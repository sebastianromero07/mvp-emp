"""Pure financial domain logic for rounding, guilty-pleasure tax, and fixed biweekly rules."""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal, ROUND_CEILING, ROUND_HALF_UP
from typing import Iterable

PENNY = Decimal("0.01")

GUILTY_KEYWORDS: tuple[str, ...] = (
    "starbucks",
    "rappi",
    "pedidosya",
    "pedidos ya",
    "juan valdez",
    "dunkin",
    "bembos",
    "kfc",
    "mcdonald",
    "burger king",
    "uber eats",
    "cineplanet",
    "cinemark",
    "cafe",
    "café",
    "coffee",
    "delivery",
    "pizza",
    "sushi",
)


@dataclass(frozen=True)
class SavingsRules:
    rounding_enabled: bool = True
    rounding_step_pen: int = 2  # 1, 2, or 5 PEN
    guilty_tax_enabled: bool = True
    guilty_tax_pen: Decimal = Decimal("3.00")  # +S/ 3 or +S/ 5
    fixed_biweekly_enabled: bool = True
    fixed_biweekly_pen: Decimal = Decimal("20.00")


@dataclass(frozen=True)
class SavingsBreakdown:
    amount_pen: Decimal
    merchant: str
    rounding_pen: Decimal
    guilty_tax_pen: Decimal
    total_saved_pen: Decimal
    is_guilty_pleasure: bool


def _to_decimal(value: float | int | str | Decimal) -> Decimal:
    return Decimal(str(value)).quantize(PENNY, rounding=ROUND_HALF_UP)


def is_guilty_pleasure_merchant(merchant: str) -> bool:
    normalized = (merchant or "").strip().lower()
    return any(keyword in normalized for keyword in GUILTY_KEYWORDS)


def calculate_rounding(amount_pen: float | int | str | Decimal, step_pen: int = 1) -> Decimal:
    """Round an expense up to the next multiple of `step_pen` (1, 2, or 5 S/).

    If the expense is already an exact multiple of `step_pen`, rounding is S/ 0.00.
    """
    if step_pen not in (1, 2, 5):
        raise ValueError("rounding_step_pen debe ser 1, 2 o 5")

    amount = _to_decimal(amount_pen)
    if amount <= Decimal("0.00"):
        raise ValueError("El monto del consumo debe ser mayor a 0")

    step = Decimal(step_pen)
    next_multiple = (amount / step).to_integral_value(rounding=ROUND_CEILING) * step
    diff = (next_multiple - amount).quantize(PENNY, rounding=ROUND_HALF_UP)
    return diff


def calculate_expense_savings(
    amount_pen: float | int | str | Decimal,
    merchant: str,
    rules: SavingsRules,
    force_guilty: bool | None = None,
) -> SavingsBreakdown:
    """Compute rounding + guilty-pleasure tax savings for a single expense."""
    amount = _to_decimal(amount_pen)
    rounding_saved = (
        calculate_rounding(amount, rules.rounding_step_pen)
        if rules.rounding_enabled
        else Decimal("0.00")
    )

    is_guilty = force_guilty if force_guilty is not None else is_guilty_pleasure_merchant(merchant)
    guilty_saved = (
        _to_decimal(rules.guilty_tax_pen)
        if (rules.guilty_tax_enabled and is_guilty)
        else Decimal("0.00")
    )

    total = (rounding_saved + guilty_saved).quantize(PENNY, rounding=ROUND_HALF_UP)
    return SavingsBreakdown(
        amount_pen=amount,
        merchant=merchant,
        rounding_pen=rounding_saved,
        guilty_tax_pen=guilty_saved,
        total_saved_pen=total,
        is_guilty_pleasure=is_guilty,
    )


def summarize_biweekly_piggybank(
    breakdowns: Iterable[SavingsBreakdown],
    rules: SavingsRules,
    include_fixed_biweekly: bool = True,
) -> dict[str, Decimal | int]:
    """Aggregate total pending PEN in the biweekly piggy bank."""
    items = list(breakdowns)
    rounding_total = sum((b.rounding_pen for b in items), Decimal("0.00"))
    guilty_total = sum((b.guilty_tax_pen for b in items), Decimal("0.00"))
    fixed_total = (
        _to_decimal(rules.fixed_biweekly_pen)
        if (include_fixed_biweekly and rules.fixed_biweekly_enabled)
        else Decimal("0.00")
    )
    grand_total = (rounding_total + guilty_total + fixed_total).quantize(PENNY, rounding=ROUND_HALF_UP)
    return {
        "consumos_count": len(items),
        "rounding_total_pen": rounding_total.quantize(PENNY),
        "guilty_tax_total_pen": guilty_total.quantize(PENNY),
        "fixed_biweekly_pen": fixed_total.quantize(PENNY),
        "pending_total_pen": grand_total,
    }
