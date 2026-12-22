"""Extractor of card/wallet consumption notifications from BCP, Interbank, BBVA, and Yape."""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal
import re


@dataclass(frozen=True)
class ParsedConsumption:
    bank: str
    merchant: str
    amount_pen: Decimal
    raw_text: str


_AMOUNT_PATTERN = re.compile(r"(?:S/|PEN)\s*([0-9]+(?:[.,][0-9]{1,2})?)", re.IGNORECASE)
_MERCHANT_PATTERNS = (
    re.compile(r"(?:en|comercio|establecimiento|a)\s+([A-Z0-9ÁÉÍÓÚÑa-z0-9\s\.\-&]{2,40}?)(?:\s+(?:por|el|con|el día|$|,|\.))", re.IGNORECASE),
    re.compile(r"(?:Yapeaste|Pagaste)\s+(?:S/|PEN)\s*[0-9]+(?:[.,][0-9]{1,2})?\s+a\s+([A-Z0-9ÁÉÍÓÚÑa-z0-9\s\.\-&]{2,40})", re.IGNORECASE),
)


def detect_bank(text: str) -> str:
    low = text.lower()
    if "yape" in low:
        return "Yape"
    if "interbank" in low:
        return "Interbank"
    if "bbva" in low:
        return "BBVA"
    if "bcp" in low:
        return "BCP"
    return "Banca Perú"


def parse_consumption_email(text: str) -> ParsedConsumption:
    """Parse a Peruvian bank/wallet notification text into bank, merchant, and amount in PEN."""
    cleaned = " ".join((text or "").strip().split())
    if not cleaned:
        raise ValueError("El texto de la notificación está vacío")

    amount_match = _AMOUNT_PATTERN.search(cleaned)
    if not amount_match:
        raise ValueError("No se encontró un monto en soles (ej. S/ 14.20)")

    amount_str = amount_match.group(1).replace(",", ".")
    amount = Decimal(amount_str)

    merchant = "Consumo Comercio"
    for pattern in _MERCHANT_PATTERNS:
        m = pattern.search(cleaned)
        if m:
            candidate = m.group(1).strip(" .,-")
            if candidate:
                merchant = candidate
                break

    return ParsedConsumption(
        bank=detect_bank(cleaned),
        merchant=merchant,
        amount_pen=amount,
        raw_text=cleaned,
    )
