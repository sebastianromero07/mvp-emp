"""Biweekly sweep calculation, unique cents reconciliation, FX spread, and APY math."""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
import hashlib

PENNY = Decimal("0.01")


@dataclass(frozen=True)
class SweepQuote:
    base_amount_pen: Decimal
    unique_cents_pen: Decimal
    payable_amount_pen: Decimal
    fx_rate_pen_per_usdc: Decimal
    spread_bps: int
    effective_rate_pen_per_usdc: Decimal
    estimated_usdc: Decimal
    reference_code: str


def compute_unique_cents(user_id: str, pending_pen: Decimal, nonce: int = 1) -> Decimal:
    """Generate deterministic unique cents (0.01 .. 0.09) to reconcile Yape/CCE sweeps."""
    seed = f"{user_id}:{pending_pen}:{nonce}".encode("utf-8")
    digest = hashlib.sha256(seed).hexdigest()
    cent_digit = (int(digest[:4], 16) % 9) + 1
    return Decimal(f"0.0{cent_digit}")


def quote_biweekly_sweep(
    user_id: str,
    pending_pen: float | int | str | Decimal,
    fx_rate_pen_per_usdc: float | int | str | Decimal = "3.75",
    spread_bps: int = 45,
    nonce: int = 1,
) -> SweepQuote:
    """Build a biweekly sweep quote from PEN to USDC for DeFindex vault deposit."""
    base = Decimal(str(pending_pen)).quantize(PENNY, rounding=ROUND_HALF_UP)
    if base <= Decimal("0.00"):
        raise ValueError("El monto del barrido debe ser mayor a S/ 0.00")

    rate = Decimal(str(fx_rate_pen_per_usdc))
    if rate <= Decimal("0.00"):
        raise ValueError("El tipo de cambio debe ser positivo")

    unique_cents = compute_unique_cents(user_id, base, nonce=nonce)
    payable = (base + unique_cents).quantize(PENNY, rounding=ROUND_HALF_UP)

    spread_multiplier = Decimal("1") + (Decimal(spread_bps) / Decimal("10000"))
    effective_rate = (rate * spread_multiplier).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)
    estimated_usdc = (payable / effective_rate).quantize(PENNY, rounding=ROUND_HALF_UP)

    ref_hash = hashlib.sha256(f"{user_id}:{payable}:{nonce}".encode("utf-8")).hexdigest()[:8].upper()
    return SweepQuote(
        base_amount_pen=base,
        unique_cents_pen=unique_cents,
        payable_amount_pen=payable,
        fx_rate_pen_per_usdc=rate.quantize(Decimal("0.01")),
        spread_bps=spread_bps,
        effective_rate_pen_per_usdc=effective_rate,
        estimated_usdc=estimated_usdc,
        reference_code=f"BOL-{ref_hash}",
    )


def estimate_daily_yield_usdc(balance_usdc: float | int | str | Decimal, apy_percent: float | int | str | Decimal) -> Decimal:
    """Estimate daily yield in USDC given vault balance and APY %."""
    bal = Decimal(str(balance_usdc))
    apy = Decimal(str(apy_percent)) / Decimal("100")
    if bal <= Decimal("0") or apy <= Decimal("0"):
        return Decimal("0.00")
    daily = bal * (apy / Decimal("365"))
    return daily.quantize(PENNY, rounding=ROUND_HALF_UP)
