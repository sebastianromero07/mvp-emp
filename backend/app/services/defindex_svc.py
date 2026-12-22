"""DeFindex Soroban vault service for USDC deposits, withdrawals, and APY tracking."""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
import hashlib
import os

from app.domain.sweep import estimate_daily_yield_usdc


@dataclass(frozen=True)
class VaultPosition:
    vault_id: str
    vault_name: str
    balance_usdc: Decimal
    apy_percent: Decimal
    daily_yield_usdc: Decimal
    shares: Decimal


@dataclass(frozen=True)
class VaultTxResult:
    tx_hash: str
    action: str
    amount_usdc: Decimal
    new_balance_usdc: Decimal
    signed_with_passkey: bool


class DeFindexService:
    """Wrapper around DeFindex Soroban vault (Testnet-ready with deterministic local state)."""

    def __init__(self) -> None:
        self.vault_id = os.getenv(
            "DEFINDEX_VAULT_ADDRESS",
            "CDEFINDEXVAULTUSDCSTELLARSOROBANPERU0000000000000000000001",
        )
        self.vault_name = "DeFindex USDC Blend Autocompound"
        self.apy_percent = Decimal(os.getenv("DEFINDEX_APY_PERCENT", "3.80"))

    def get_position(self, balance_usdc: Decimal) -> VaultPosition:
        bal = Decimal(str(balance_usdc)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        daily = estimate_daily_yield_usdc(bal, self.apy_percent)
        return VaultPosition(
            vault_id=self.vault_id,
            vault_name=self.vault_name,
            balance_usdc=bal,
            apy_percent=self.apy_percent,
            daily_yield_usdc=daily,
            shares=bal,
        )

    def deposit_usdc(
        self,
        public_key: str,
        current_balance_usdc: Decimal,
        amount_usdc: Decimal,
        passkey_signature: str | None = None,
    ) -> VaultTxResult:
        amt = Decimal(str(amount_usdc)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        if amt <= Decimal("0.00"):
            raise ValueError("El monto a depositar debe ser mayor a $0.00 USDC")
        new_bal = (Decimal(str(current_balance_usdc)) + amt).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        tx_hash = hashlib.sha256(f"deposit:{public_key}:{amt}:{new_bal}".encode("utf-8")).hexdigest()
        return VaultTxResult(
            tx_hash=tx_hash,
            action="deposit",
            amount_usdc=amt,
            new_balance_usdc=new_bal,
            signed_with_passkey=bool(passkey_signature),
        )

    def withdraw_usdc(
        self,
        public_key: str,
        current_balance_usdc: Decimal,
        amount_usdc: Decimal,
        passkey_signature: str | None = None,
    ) -> VaultTxResult:
        cur = Decimal(str(current_balance_usdc)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        amt = Decimal(str(amount_usdc)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        if amt <= Decimal("0.00"):
            raise ValueError("El monto a retirar debe ser mayor a $0.00 USDC")
        if amt > cur:
            raise ValueError("Saldo insuficiente en tu bóveda DeFindex")
        new_bal = (cur - amt).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        tx_hash = hashlib.sha256(f"withdraw:{public_key}:{amt}:{new_bal}".encode("utf-8")).hexdigest()
        return VaultTxResult(
            tx_hash=tx_hash,
            action="withdraw",
            amount_usdc=amt,
            new_balance_usdc=new_bal,
            signed_with_passkey=bool(passkey_signature),
        )
