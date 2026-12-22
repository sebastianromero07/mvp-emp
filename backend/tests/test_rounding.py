from decimal import Decimal
import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.domain.rounding import (
    SavingsRules,
    calculate_expense_savings,
    calculate_rounding,
    summarize_biweekly_piggybank,
)
from app.domain.sweep import estimate_daily_yield_usdc, quote_biweekly_sweep
from app.services.email_parser import parse_consumption_email


class TestRoundingDomain(unittest.TestCase):
    def test_rounding_step_1_2_5(self):
        self.assertEqual(calculate_rounding("14.20", step_pen=1), Decimal("0.80"))
        self.assertEqual(calculate_rounding("14.20", step_pen=2), Decimal("1.80"))
        self.assertEqual(calculate_rounding("14.20", step_pen=5), Decimal("0.80"))
        self.assertEqual(calculate_rounding("10.00", step_pen=5), Decimal("0.00"))
        self.assertEqual(calculate_rounding("11.10", step_pen=5), Decimal("3.90"))

    def test_invalid_step_or_amount_raises(self):
        with self.assertRaises(ValueError):
            calculate_rounding("10.50", step_pen=3)
        with self.assertRaises(ValueError):
            calculate_rounding("0", step_pen=1)

    def test_guilty_pleasure_tax_applied_for_starbucks_and_rappi(self):
        rules = SavingsRules(
            rounding_enabled=True,
            rounding_step_pen=2,
            guilty_tax_enabled=True,
            guilty_tax_pen=Decimal("3.00"),
            fixed_biweekly_enabled=True,
            fixed_biweekly_pen=Decimal("20.00"),
        )
        sb = calculate_expense_savings("14.20", "Starbucks Miraflores", rules)
        self.assertTrue(sb.is_guilty_pleasure)
        self.assertEqual(sb.rounding_pen, Decimal("1.80"))
        self.assertEqual(sb.guilty_tax_pen, Decimal("3.00"))
        self.assertEqual(sb.total_saved_pen, Decimal("4.80"))

        supermarket = calculate_expense_savings("48.60", "Metro Supermercado", rules)
        self.assertFalse(supermarket.is_guilty_pleasure)
        self.assertEqual(supermarket.rounding_pen, Decimal("1.40"))
        self.assertEqual(supermarket.guilty_tax_pen, Decimal("0.00"))
        self.assertEqual(supermarket.total_saved_pen, Decimal("1.40"))

        summary = summarize_biweekly_piggybank([sb, supermarket], rules)
        self.assertEqual(summary["consumos_count"], 2)
        self.assertEqual(summary["pending_total_pen"], Decimal("26.20"))

    def test_sweep_quote_and_daily_yield(self):
        quote = quote_biweekly_sweep("demo@bolsillo.pe", "38.50", fx_rate_pen_per_usdc="3.75", spread_bps=45)
        self.assertGreater(quote.unique_cents_pen, Decimal("0.00"))
        self.assertLess(quote.unique_cents_pen, Decimal("0.10"))
        self.assertEqual(quote.payable_amount_pen, quote.base_amount_pen + quote.unique_cents_pen)
        self.assertGreater(quote.estimated_usdc, Decimal("9.00"))

        daily = estimate_daily_yield_usdc("100.00", "3.80")
        self.assertEqual(daily, Decimal("0.01"))

    def test_email_parser_peruvian_banks(self):
        parsed = parse_consumption_email("BCP: Realizaste un consumo en Starbucks Jockey por S/ 14.20 el 12/11.")
        self.assertEqual(parsed.bank, "BCP")
        self.assertEqual(parsed.merchant, "Starbucks Jockey")
        self.assertEqual(parsed.amount_pen, Decimal("14.20"))

        yape = parse_consumption_email("Yape: Yapeaste S/ 27.40 a Rappi Delivery")
        self.assertEqual(yape.bank, "Yape")
        self.assertEqual(yape.merchant, "Rappi Delivery")
        self.assertEqual(yape.amount_pen, Decimal("27.40"))


if __name__ == "__main__":
    unittest.main()
