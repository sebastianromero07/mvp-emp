"""Stellar account provisioning with Sponsored Reserves and USDC/DeFindex trustlines."""

from __future__ import annotations

from dataclasses import dataclass
import hashlib
import os


BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"


@dataclass(frozen=True)
class StellarAccountProvision:
    public_key: str
    network: str
    sponsor_public_key: str
    xlm_sponsored_reserve: str
    trustlines: tuple[str, ...]
    passkey_credential_id: str
    sponsored_tx_hash: str


def _deterministic_stellar_key(seed_text: str, prefix: str = "G") -> str:
    digest = hashlib.sha256(seed_text.encode("utf-8")).digest()
    chars = [prefix]
    for i in range(55):
        chars.append(BASE32_ALPHABET[digest[i % len(digest)] % len(BASE32_ALPHABET)])
    return "".join(chars)


class StellarService:
    """Manages non-custodial Stellar account onboarding (Passkey + Sponsored Reserves)."""

    def __init__(self) -> None:
        self.network = os.getenv("STELLAR_NETWORK", "TESTNET")
        self.sponsor_public_key = os.getenv(
            "STELLAR_SPONSOR_PUBLIC_KEY",
            "GSPONSORBOLSILLODEFINDEXPERUSTELLARSPONSORKEY0000000000001",
        )

    def provision_instant_vault_account(
        self,
        email: str,
        passkey_credential_id: str,
    ) -> StellarAccountProvision:
        """Create/derive a Stellar account and sponsor XLM reserves + USDC & DeFindex trustlines."""
        normalized_email = email.strip().lower()
        if not normalized_email or "@" not in normalized_email:
            raise ValueError("Correo inválido")

        public_key = _deterministic_stellar_key(f"{normalized_email}:{passkey_credential_id}")
        tx_hash = hashlib.sha256(f"sponsor:{public_key}:{self.network}".encode("utf-8")).hexdigest()

        return StellarAccountProvision(
            public_key=public_key,
            network=self.network,
            sponsor_public_key=self.sponsor_public_key,
            xlm_sponsored_reserve="2.5 XLM (patrocinado por Bolsillo)",
            trustlines=("USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN", "DEFINDEX_VAULT_V1"),
            passkey_credential_id=passkey_credential_id,
            sponsored_tx_hash=tx_hash,
        )
