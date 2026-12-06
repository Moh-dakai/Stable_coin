"""Real settlement rail: USDC payments on the Stellar network.

The merchant pays in NGN; Fasa converts that to USDC and settles it on
Stellar to the destination's payout account, which an off-ramp partner
pays out in GHS / XOF. This module owns the on-chain hop.

Configuration (environment, or backend/.env -- see .env.example):

    FASA_TREASURY_SECRET   secret key of the account that sends USDC
    FASA_PAYOUT_ACCOUNTS   destination_id=G... pairs, comma separated
    STELLAR_USDC_ISSUER    USDC issuer (default: Circle's testnet issuer)
    STELLAR_HORIZON_URL    Horizon server (default: public testnet)
    FASA_NGN_PER_USDC      demo FX rate used for the NGN -> USDC leg

If the treasury secret or payout accounts are missing, get_rail() returns
None and the API falls back to the simulated rail in settlement.py, so the
demo still runs with zero setup.

Only testnet is supported: nothing here is hardened for real funds.
"""

from __future__ import annotations

import os
import time
from dataclasses import dataclass
from decimal import Decimal, ROUND_DOWN
from pathlib import Path

from dotenv import load_dotenv
from stellar_sdk import Asset, Keypair, Network, Server, TransactionBuilder
from stellar_sdk.exceptions import BaseHorizonError, ConnectionError as StellarConnectionError

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

TESTNET_HORIZON_URL = "https://horizon-testnet.stellar.org"
# Circle's USDC issuer on Stellar testnet (https://developers.circle.com/stablecoins/usdc-contract-addresses)
CIRCLE_TESTNET_USDC_ISSUER = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"
DEFAULT_NGN_PER_USDC = Decimal("1550")
EXPLORER_TX_URL = "https://stellar.expert/explorer/testnet/tx/{}"

_STROOP = Decimal("0.0000001")  # Stellar amounts carry at most 7 decimals

# Horizon operation result codes -> something a merchant-support agent can act on.
_OP_ERRORS = {
    "op_underfunded": "The Fasa treasury account doesn't hold enough USDC to settle this payment.",
    "op_no_trust": "The recipient's Stellar account has no USDC trustline.",
    "op_no_destination": "The recipient's Stellar account doesn't exist on the network.",
    "op_line_full": "The recipient's USDC trustline limit is full.",
    "op_src_no_trust": "The Fasa treasury account has no USDC trustline.",
    "op_no_issuer": "The configured USDC issuer doesn't exist on this network.",
}


class SettlementError(Exception):
    """The on-chain hop failed; nothing was debited."""


@dataclass
class SettlementResult:
    tx_hash: str
    ledger: int
    usdc_amount: Decimal
    seconds: float

    @property
    def explorer_url(self) -> str:
        return EXPLORER_TX_URL.format(self.tx_hash)


def ngn_to_usdc(amount_ngn: int, rate: Decimal | None = None) -> Decimal:
    """Convert a whole-naira amount to USDC, rounded down to Stellar's 7-decimal precision."""
    rate = rate if rate is not None else ngn_per_usdc()
    return (Decimal(amount_ngn) / rate).quantize(_STROOP, rounding=ROUND_DOWN)


def ngn_per_usdc() -> Decimal:
    return Decimal(os.getenv("FASA_NGN_PER_USDC", str(DEFAULT_NGN_PER_USDC)))


def _parse_payout_accounts(raw: str) -> dict[str, str]:
    accounts = {}
    for pair in filter(None, (p.strip() for p in raw.split(","))):
        dest_id, _, public_key = pair.partition("=")
        if not public_key:
            raise ValueError(f"FASA_PAYOUT_ACCOUNTS entry {pair!r} must look like destination_id=G...")
        Keypair.from_public_key(public_key.strip())  # validates the key, raises on typos
        accounts[dest_id.strip()] = public_key.strip()
    return accounts


class StellarRail:
    def __init__(self, treasury_secret: str, payout_accounts: dict[str, str],
                 usdc_issuer: str = CIRCLE_TESTNET_USDC_ISSUER,
                 horizon_url: str = TESTNET_HORIZON_URL):
        self.treasury = Keypair.from_secret(treasury_secret)
        self.payout_accounts = payout_accounts
        self.usdc = Asset("USDC", usdc_issuer)
        self.server = Server(horizon_url)
        self.network_passphrase = Network.TESTNET_NETWORK_PASSPHRASE

    def payout_account(self, destination_id: str) -> str:
        try:
            return self.payout_accounts[destination_id]
        except KeyError:
            raise SettlementError(f"No Stellar payout account is configured for {destination_id!r}.") from None

    def pay(self, destination_id: str, usdc_amount: Decimal, memo: str) -> SettlementResult:
        if usdc_amount <= 0:
            raise SettlementError("Amount is too small to settle in USDC.")
        destination = self.payout_account(destination_id)

        start = time.monotonic()
        try:
            source = self.server.load_account(self.treasury.public_key)
            tx = (
                TransactionBuilder(source, self.network_passphrase, base_fee=self._base_fee())
                .append_payment_op(destination=destination, asset=self.usdc, amount=str(usdc_amount))
                .add_text_memo(memo[:28])
                .set_timeout(30)
                .build()
            )
            tx.sign(self.treasury)
            response = self.server.submit_transaction(tx)
        except StellarConnectionError as e:
            raise SettlementError("Couldn't reach the Stellar network. Try again shortly.") from e
        except BaseHorizonError as e:
            raise SettlementError(_describe_horizon_error(e)) from e

        return SettlementResult(
            tx_hash=response["hash"],
            ledger=response["ledger"],
            usdc_amount=usdc_amount,
            seconds=round(time.monotonic() - start, 1),
        )

    def _base_fee(self) -> int:
        try:
            return max(100, int(self.server.fetch_base_fee()))
        except Exception:
            return 100


def _describe_horizon_error(e: BaseHorizonError) -> str:
    codes = (getattr(e, "extras", None) or {}).get("result_codes", {})
    for op_code in codes.get("operations") or []:
        if op_code in _OP_ERRORS:
            return _OP_ERRORS[op_code]
    if getattr(e, "status", None) == 404:
        return "The Fasa treasury account doesn't exist on the network. Run scripts/setup_testnet.py."
    tx_code = codes.get("transaction")
    return f"Stellar rejected the settlement ({tx_code or getattr(e, 'title', None) or 'unknown error'})."


def get_rail() -> StellarRail | None:
    """The configured Stellar rail, or None to use the simulated one."""
    secret = os.getenv("FASA_TREASURY_SECRET", "").strip()
    accounts_raw = os.getenv("FASA_PAYOUT_ACCOUNTS", "").strip()
    if not secret or not accounts_raw:
        return None
    return StellarRail(
        treasury_secret=secret,
        payout_accounts=_parse_payout_accounts(accounts_raw),
        usdc_issuer=os.getenv("STELLAR_USDC_ISSUER", "").strip() or CIRCLE_TESTNET_USDC_ISSUER,
        horizon_url=os.getenv("STELLAR_HORIZON_URL", "").strip() or TESTNET_HORIZON_URL,
    )
