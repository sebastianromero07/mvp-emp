import sys
from pathlib import Path
import unittest
from fastapi import HTTPException

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.api.routes import (
    ConsumptionRequest,
    PasskeyRegisterRequest,
    RulesUpdateRequest,
    WebhookPaymentConfirmRequest,
    WithdrawRequest,
    add_consumption,
    confirm_sweep_webhook,
    create_sweep_quote,
    register_passkey,
    update_rules,
    withdraw_to_bank,
)


class TestApiFlowsAndWebhooks(unittest.TestCase):
    def test_full_passkey_rules_consumption_sweep_and_withdraw_flow(self):
        email = "incuva-pilot@bolsillo.pe"
        dash = register_passkey(
            PasskeyRegisterRequest(email=email, passkey_credential_id="pk-test-001")
        )
        self.assertTrue(dash["stellar"]["public_key"].startswith("G"))
        self.assertEqual(len(dash["stellar"]["trustlines"]), 2)
        initial_usdc = dash["vault"]["balance_usdc"]

        # Update rules to S/ 5 rounding and +S/ 5 guilty tax
        updated = update_rules(
            email,
            RulesUpdateRequest(
                rounding_enabled=True,
                rounding_step_pen=5,
                guilty_tax_enabled=True,
                guilty_tax_pen=5.0,
                fixed_biweekly_enabled=True,
                fixed_biweekly_pen=20.0,
            ),
        )
        self.assertEqual(updated["rules"]["rounding_step_pen"], 5)

        # Parse bank email consumption
        added = add_consumption(
            email,
            ConsumptionRequest(raw_email_text="Interbank: Consumo en Starbucks Miraflores por S/ 16.00"),
        )
        self.assertEqual(added["added"]["rounding_pen"], 4.0)
        self.assertEqual(added["added"]["guilty_tax_pen"], 5.0)

        # Generate biweekly sweep quote
        quote = create_sweep_quote(email)
        self.assertTrue(quote["reference_code"].startswith("BOL-"))

        # Wrong amount should fail reconciliation
        with self.assertRaises(HTTPException) as ctx:
            confirm_sweep_webhook(
                WebhookPaymentConfirmRequest(
                    user_id=email,
                    reference_code=quote["reference_code"],
                    paid_amount_pen=1.00,
                )
            )
        self.assertEqual(ctx.exception.status_code, 400)

        # Exact unique-cents amount should succeed and deposit USDC into DeFindex
        confirmed = confirm_sweep_webhook(
            WebhookPaymentConfirmRequest(
                user_id=email,
                reference_code=quote["reference_code"],
                paid_amount_pen=quote["payable_amount_pen"],
            )
        )
        self.assertGreater(confirmed["dashboard"]["vault"]["balance_usdc"], initial_usdc)
        self.assertEqual(confirmed["dashboard"]["piggybank"]["consumos_count"], 0)

        # Withdraw part of USDC back to Yape
        withdrawn = withdraw_to_bank(
            email,
            WithdrawRequest(
                amount_usdc=10.0,
                destination_type="Yape / Plin",
                destination_account="987654321",
            ),
        )
        self.assertEqual(withdrawn["withdrawn_usdc"], 10.0)
        self.assertLess(
            withdrawn["dashboard"]["vault"]["balance_usdc"],
            confirmed["dashboard"]["vault"]["balance_usdc"],
        )


if __name__ == "__main__":
    unittest.main()
