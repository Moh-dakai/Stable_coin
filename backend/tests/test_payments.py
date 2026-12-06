import importlib
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient

from app import data, main, stellar_rail

KWAME = "GCEZWKCA5VLDNRLN3RPRJMRZOX3Z6G5CHCGSNFHEYVXM3XOJMDS674JZ"


@pytest.fixture(autouse=True)
def fresh_state(monkeypatch):
    importlib.reload(data)  # in-memory ledger resets per test
    for var in ("FASA_TREASURY_SECRET", "FASA_PAYOUT_ACCOUNTS", "STELLAR_USDC_ISSUER", "FASA_NGN_PER_USDC"):
        monkeypatch.delenv(var, raising=False)


@pytest.fixture
def client():
    return TestClient(main.app)


class FakeRail:
    def __init__(self, error=None):
        self.error = error
        self.calls = []

    def pay(self, destination_id, usdc_amount, memo):
        self.calls.append((destination_id, usdc_amount, memo))
        if self.error:
            raise stellar_rail.SettlementError(self.error)
        return stellar_rail.SettlementResult(tx_hash="ab" * 32, ledger=123, usdc_amount=usdc_amount, seconds=4.2)


def test_ngn_to_usdc_rounds_down_to_stroops():
    assert stellar_rail.ngn_to_usdc(150000, Decimal("1550")) == Decimal("96.7741935")
    assert stellar_rail.ngn_to_usdc(1, Decimal("3")) == Decimal("0.3333333")


def test_unconfigured_rail_falls_back_to_simulation(client):
    assert stellar_rail.get_rail() is None
    assert client.get("/api/settlement").json() == {
        "rail": "simulated", "asset": None, "treasury_account": None, "ngn_per_usdc": None}
    r = client.post("/api/payments", json={"destination_id": "kwame", "amount": 150000})
    assert r.status_code == 200
    assert r.json()["rail"] == "simulated"
    assert r.json()["stellar_tx_hash"] is None


def test_stellar_payment_records_tx_hash_and_debits_balance(client, monkeypatch):
    rail = FakeRail()
    monkeypatch.setattr(stellar_rail, "get_rail", lambda: rail)
    balance = data.merchant.balance

    r = client.post("/api/payments", json={"destination_id": "kwame", "amount": 155000})

    assert r.status_code == 200
    body = r.json()
    assert rail.calls == [("kwame", Decimal("100.0000000"), "INV-0149")]
    assert body["rail"] == "stellar-testnet"
    assert body["usdc_amount"] == "100.0000000"
    assert body["explorer_url"] == "https://stellar.expert/explorer/testnet/tx/" + "ab" * 32
    assert body["transaction"]["stellar_tx_hash"] == "ab" * 32
    assert body["transaction"]["invoice_no"] == "INV-0149"
    assert data.merchant.balance == balance - 155000 - body["fee"]


def test_failed_settlement_moves_nothing(client, monkeypatch):
    monkeypatch.setattr(stellar_rail, "get_rail", lambda: FakeRail(error="treasury is empty"))
    balance, n_tx = data.merchant.balance, len(data.transactions)

    r = client.post("/api/payments", json={"destination_id": "kwame", "amount": 150000})

    assert r.status_code == 502
    assert "treasury is empty" in r.json()["detail"]
    assert data.merchant.balance == balance
    assert len(data.transactions) == n_tx
    assert data.peek_invoice_no() == "INV-0149"  # invoice number not burned


def test_get_rail_reads_environment(monkeypatch):
    from stellar_sdk import Keypair
    secret = Keypair.random().secret
    monkeypatch.setenv("FASA_TREASURY_SECRET", secret)
    monkeypatch.setenv("FASA_PAYOUT_ACCOUNTS", f"kwame={KWAME}")
    rail = stellar_rail.get_rail()
    assert rail.payout_account("kwame") == KWAME
    assert rail.usdc.issuer == stellar_rail.CIRCLE_TESTNET_USDC_ISSUER
    with pytest.raises(stellar_rail.SettlementError):
        rail.payout_account("fatou")


def test_bad_payout_account_is_rejected(monkeypatch):
    from stellar_sdk import Keypair
    monkeypatch.setenv("FASA_TREASURY_SECRET", Keypair.random().secret)
    monkeypatch.setenv("FASA_PAYOUT_ACCOUNTS", "kwame=GNOTAKEY")
    with pytest.raises(Exception):
        stellar_rail.get_rail()
