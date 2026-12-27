"""FastAPI routes for Bolsillo PWA: Passkey auth, rules, consumption parsing, sweep & DeFindex."""

from __future__ import annotations

from datetime import datetime, timezone
from decimal import Decimal
import uuid
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.domain.rounding import SavingsRules, calculate_expense_savings
from app.domain.sweep import quote_biweekly_sweep
from app.services.defindex_svc import DeFindexService
from app.services.email_parser import parse_consumption_email
from app.services.stellar_svc import StellarService

router = APIRouter(prefix="/api", tags=["bolsillo"])
stellar_svc = StellarService()
defindex_svc = DeFindexService()


class PasskeyRegisterRequest(BaseModel):
    email: str = Field(..., min_length=5)
    passkey_credential_id: str = Field(..., min_length=4)
    public_key: str | None = None
    encrypted_seed: str | None = None
    fund_testnet: bool = False


class RulesUpdateRequest(BaseModel):
    rounding_enabled: bool = True
    rounding_step_pen: int = Field(2, pattern="^(1|2|5)$") if False else 2
    guilty_tax_enabled: bool = True
    guilty_tax_pen: float = 3.0
    fixed_biweekly_enabled: bool = True
    fixed_biweekly_pen: float = 20.0


class ConsumptionRequest(BaseModel):
    raw_email_text: str | None = None
    merchant: str | None = None
    amount_pen: float | None = None
    bank: str = "Yape"
    force_guilty: bool | None = None


class WebhookPaymentConfirmRequest(BaseModel):
    user_id: str
    reference_code: str
    paid_amount_pen: float
    passkey_signature: str = "webauthn-demo-sig"


class WithdrawRequest(BaseModel):
    amount_usdc: float = Field(..., gt=0)
    destination_type: str = "Yape / Plin"
    destination_account: str = Field(..., min_length=6)
    passkey_signature: str = "webauthn-demo-sig"


def _seed_user_state(
    email: str,
    passkey_credential_id: str,
    client_public_key: str | None = None,
    encrypted_seed: str | None = None,
    fund_testnet: bool = False,
) -> dict:
    user_id = email.strip().lower()
    provision = stellar_svc.provision_instant_vault_account(
        email,
        passkey_credential_id,
        client_public_key=client_public_key,
        fund_with_friendbot=fund_testnet,
    )
    rules = SavingsRules(
        rounding_enabled=True,
        rounding_step_pen=2,
        guilty_tax_enabled=True,
        guilty_tax_pen=Decimal("3.00"),
        fixed_biweekly_enabled=True,
        fixed_biweekly_pen=Decimal("20.00"),
    )
    sample_consumos = [
        {"id": "c-1", "bank": "Yape", "merchant": "Starbucks Jockey", "amount_pen": 14.20},
        {"id": "c-2", "bank": "BCP", "merchant": "Rappi Delivery", "amount_pen": 27.40},
        {"id": "c-3", "bank": "Interbank", "merchant": "Tambo+", "amount_pen": 9.30},
        {"id": "c-4", "bank": "BBVA", "merchant": "Metro Supermercado", "amount_pen": 48.60},
    ]
    consumptions = []
    for item in sample_consumos:
        br = calculate_expense_savings(item["amount_pen"], item["merchant"], rules)
        consumptions.append(
            {
                "id": item["id"],
                "bank": item["bank"],
                "merchant": br.merchant,
                "amount_pen": float(br.amount_pen),
                "rounding_pen": float(br.rounding_pen),
                "guilty_tax_pen": float(br.guilty_tax_pen),
                "total_saved_pen": float(br.total_saved_pen),
                "is_guilty_pleasure": br.is_guilty_pleasure,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )

    return {
        "user_id": user_id,
        "email": user_id,
        "provision": {
            "public_key": provision.public_key,
            "network": provision.network,
            "network_passphrase": provision.network_passphrase,
            "horizon_url": provision.horizon_url,
            "friendbot_funded": provision.friendbot_funded,
            "xlm_balance": provision.xlm_balance,
            "trustlines": list(provision.trustlines),
            "passkey_credential_id": provision.passkey_credential_id,
            "sponsored_tx_hash": provision.sponsored_tx_hash,
            "explorer_url": provision.explorer_url,
            "encrypted_seed": encrypted_seed,
        },
        "rules": {
            "rounding_enabled": rules.rounding_enabled,
            "rounding_step_pen": rules.rounding_step_pen,
            "guilty_tax_enabled": rules.guilty_tax_enabled,
            "guilty_tax_pen": float(rules.guilty_tax_pen),
            "fixed_biweekly_enabled": rules.fixed_biweekly_enabled,
            "fixed_biweekly_pen": float(rules.fixed_biweekly_pen),
        },
        "consumptions": consumptions,
        "vault_balance_usdc": Decimal("42.15"),
        "pending_quotes": {},
        "history": [],
        "nonce": 1,
    }


_USERS_DB: dict[str, dict] = {}


def _get_or_404(user_id: str) -> dict:
    key = user_id.strip().lower()
    if key not in _USERS_DB:
        raise HTTPException(status_code=404, detail="Usuario no encontrado. Registra tu bóveda primero.")
    return _USERS_DB[key]


def _compute_pending_pen(user: dict) -> Decimal:
    r = user["rules"]
    consumo_sum = sum(Decimal(str(c["total_saved_pen"])) for c in user["consumptions"])
    fixed = Decimal(str(r["fixed_biweekly_pen"])) if r["fixed_biweekly_enabled"] else Decimal("0.00")
    return (consumo_sum + fixed).quantize(Decimal("0.01"))


@router.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "bolsillo-defindex-api"}


@router.post("/auth/passkey-register")
def register_passkey(payload: PasskeyRegisterRequest) -> dict:
    key = payload.email.strip().lower()
    if key not in _USERS_DB:
        try:
            _USERS_DB[key] = _seed_user_state(
                key,
                payload.passkey_credential_id,
                client_public_key=payload.public_key,
                encrypted_seed=payload.encrypted_seed,
                fund_testnet=payload.fund_testnet,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
    return get_dashboard(key)


@router.post("/stellar/fund/{public_key}")
def fund_stellar_testnet(public_key: str) -> dict:
    return stellar_svc.fund_testnet_account(public_key)


@router.get("/stellar/balances/{public_key}")
def get_stellar_balances(public_key: str) -> dict:
    return {
        "public_key": public_key,
        "network": stellar_svc.network,
        "balances": stellar_svc.get_horizon_balances(public_key),
    }


@router.get("/dashboard/{user_id}")
def get_dashboard(user_id: str) -> dict:
    user = _get_or_404(user_id)
    pending_pen = _compute_pending_pen(user)
    pos = defindex_svc.get_position(user["vault_balance_usdc"])
    return {
        "user_id": user["user_id"],
        "email": user["email"],
        "stellar": user["provision"],
        "rules": user["rules"],
        "piggybank": {
            "pending_pen": float(pending_pen),
            "consumos_count": len(user["consumptions"]),
            "consumptions": user["consumptions"],
        },
        "vault": {
            "vault_id": pos.vault_id,
            "vault_name": pos.vault_name,
            "balance_usdc": float(pos.balance_usdc),
            "apy_percent": float(pos.apy_percent),
            "daily_yield_usdc": float(pos.daily_yield_usdc),
        },
        "history": user["history"],
    }


@router.put("/rules/{user_id}")
def update_rules(user_id: str, payload: RulesUpdateRequest) -> dict:
    user = _get_or_404(user_id)
    if payload.rounding_step_pen not in (1, 2, 5):
        raise HTTPException(status_code=400, detail="rounding_step_pen debe ser 1, 2 o 5")
    if payload.guilty_tax_pen not in (3, 5, 3.0, 5.0):
        raise HTTPException(status_code=400, detail="guilty_tax_pen debe ser 3 o 5")
    if payload.fixed_biweekly_pen < 0:
        raise HTTPException(status_code=400, detail="fixed_biweekly_pen no puede ser negativo")

    user["rules"] = {
        "rounding_enabled": payload.rounding_enabled,
        "rounding_step_pen": payload.rounding_step_pen,
        "guilty_tax_enabled": payload.guilty_tax_enabled,
        "guilty_tax_pen": float(payload.guilty_tax_pen),
        "fixed_biweekly_enabled": payload.fixed_biweekly_enabled,
        "fixed_biweekly_pen": float(payload.fixed_biweekly_pen),
    }
    return get_dashboard(user_id)


@router.post("/consumptions/{user_id}")
def add_consumption(user_id: str, payload: ConsumptionRequest) -> dict:
    user = _get_or_404(user_id)
    r = user["rules"]
    rules = SavingsRules(
        rounding_enabled=r["rounding_enabled"],
        rounding_step_pen=r["rounding_step_pen"],
        guilty_tax_enabled=r["guilty_tax_enabled"],
        guilty_tax_pen=Decimal(str(r["guilty_tax_pen"])),
        fixed_biweekly_enabled=r["fixed_biweekly_enabled"],
        fixed_biweekly_pen=Decimal(str(r["fixed_biweekly_pen"])),
    )

    try:
        if payload.raw_email_text:
            parsed = parse_consumption_email(payload.raw_email_text)
            bank = parsed.bank
            merchant = parsed.merchant
            amount_pen = parsed.amount_pen
        else:
            if not payload.merchant or payload.amount_pen is None:
                raise ValueError("Debes enviar raw_email_text o merchant + amount_pen")
            bank = payload.bank
            merchant = payload.merchant
            amount_pen = Decimal(str(payload.amount_pen))

        br = calculate_expense_savings(
            amount_pen=amount_pen,
            merchant=merchant,
            rules=rules,
            force_guilty=payload.force_guilty,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    entry = {
        "id": f"c-{uuid.uuid4().hex[:8]}",
        "bank": bank,
        "merchant": br.merchant,
        "amount_pen": float(br.amount_pen),
        "rounding_pen": float(br.rounding_pen),
        "guilty_tax_pen": float(br.guilty_tax_pen),
        "total_saved_pen": float(br.total_saved_pen),
        "is_guilty_pleasure": br.is_guilty_pleasure,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    user["consumptions"].insert(0, entry)
    return {"added": entry, "dashboard": get_dashboard(user_id)}


@router.post("/sweep/quote/{user_id}")
def create_sweep_quote(user_id: str) -> dict:
    user = _get_or_404(user_id)
    pending_pen = _compute_pending_pen(user)
    if pending_pen <= Decimal("0.00"):
        raise HTTPException(status_code=400, detail="No tienes soles pendientes en tu alcancía")

    quote = quote_biweekly_sweep(user_id=user["user_id"], pending_pen=pending_pen, nonce=user["nonce"])
    user["nonce"] += 1
    quote_dict = {
        "base_amount_pen": float(quote.base_amount_pen),
        "unique_cents_pen": float(quote.unique_cents_pen),
        "payable_amount_pen": float(quote.payable_amount_pen),
        "fx_rate_pen_per_usdc": float(quote.fx_rate_pen_per_usdc),
        "spread_bps": quote.spread_bps,
        "effective_rate_pen_per_usdc": float(quote.effective_rate_pen_per_usdc),
        "estimated_usdc": float(quote.estimated_usdc),
        "reference_code": quote.reference_code,
        "qr_payload": f"yape://pay?merchant=BolsilloPeru&amount={quote.payable_amount_pen}&ref={quote.reference_code}",
    }
    user["pending_quotes"][quote.reference_code] = quote_dict
    return quote_dict


@router.post("/webhooks/payment-confirmed")
def confirm_sweep_webhook(payload: WebhookPaymentConfirmRequest) -> dict:
    user = _get_or_404(payload.user_id)
    quote = user["pending_quotes"].get(payload.reference_code)
    if not quote:
        raise HTTPException(status_code=404, detail="Código de referencia de barrido no encontrado")

    expected = Decimal(str(quote["payable_amount_pen"])).quantize(Decimal("0.01"))
    received = Decimal(str(payload.paid_amount_pen)).quantize(Decimal("0.01"))
    if received != expected:
        raise HTTPException(
            status_code=400,
            detail=f"Monto recibido (S/ {received}) no coincide con céntimos únicos (S/ {expected})",
        )

    tx = defindex_svc.deposit_usdc(
        public_key=user["provision"]["public_key"],
        current_balance_usdc=user["vault_balance_usdc"],
        amount_usdc=Decimal(str(quote["estimated_usdc"])),
        passkey_signature=payload.passkey_signature,
    )
    user["vault_balance_usdc"] = tx.new_balance_usdc
    user["consumptions"] = []
    user["pending_quotes"].pop(payload.reference_code, None)
    user["history"].insert(
        0,
        {
            "id": f"tx-{uuid.uuid4().hex[:8]}",
            "type": "sweep_deposit",
            "amount_pen": float(expected),
            "amount_usdc": float(tx.amount_usdc),
            "tx_hash": tx.tx_hash,
            "reference_code": payload.reference_code,
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return {"tx_hash": tx.tx_hash, "dashboard": get_dashboard(user["user_id"])}


@router.post("/vault/withdraw/{user_id}")
def withdraw_to_bank(user_id: str, payload: WithdrawRequest) -> dict:
    user = _get_or_404(user_id)
    try:
        tx = defindex_svc.withdraw_usdc(
            public_key=user["provision"]["public_key"],
            current_balance_usdc=user["vault_balance_usdc"],
            amount_usdc=Decimal(str(payload.amount_usdc)),
            passkey_signature=payload.passkey_signature,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    user["vault_balance_usdc"] = tx.new_balance_usdc
    pen_out = (tx.amount_usdc * Decimal("3.73")).quantize(Decimal("0.01"))
    user["history"].insert(
        0,
        {
            "id": f"tx-{uuid.uuid4().hex[:8]}",
            "type": "withdraw",
            "amount_pen": float(pen_out),
            "amount_usdc": float(tx.amount_usdc),
            "destination": f"{payload.destination_type} ({payload.destination_account})",
            "tx_hash": tx.tx_hash,
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return {
        "tx_hash": tx.tx_hash,
        "withdrawn_usdc": float(tx.amount_usdc),
        "estimated_pen": float(pen_out),
        "dashboard": get_dashboard(user_id),
    }
