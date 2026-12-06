from pydantic import BaseModel
from typing import Literal


class Destination(BaseModel):
    id: str
    name: str
    place: str
    country: str
    currency: Literal["GHS", "XOF", "NGN"]


class Transaction(BaseModel):
    id: str
    counterparty: str
    place: str
    direction: Literal["in", "out"]
    amount: int
    currency: str = "NGN"
    date: str
    status: Literal["settled", "pending"]
    invoice_no: str
    stellar_tx_hash: str | None = None


class Merchant(BaseModel):
    name: str
    business: str
    location: str
    currency: str = "NGN"
    balance: int


class CreditProfile(BaseModel):
    score: int
    score_label: str
    tier: str
    months_active: int
    on_time_rate: float
    total_settled: int
    volume_last_90_days: int
    next_tier: str
    next_tier_progress: float


class PaymentRequest(BaseModel):
    destination_id: str
    amount: int


class SettlementStep(BaseModel):
    label: str
    detail: str


class PaymentReceipt(BaseModel):
    transaction: Transaction
    fee: int
    risk_score: float
    settlement_seconds: float
    steps: list[SettlementStep]
    rail: Literal["stellar-testnet", "simulated"] = "simulated"
    usdc_amount: str | None = None
    stellar_tx_hash: str | None = None
    explorer_url: str | None = None


class SettlementInfo(BaseModel):
    rail: Literal["stellar-testnet", "simulated"]
    asset: str | None = None
    treasury_account: str | None = None
    ngn_per_usdc: str | None = None
