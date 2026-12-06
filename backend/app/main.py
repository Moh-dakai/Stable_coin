from datetime import date

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from . import data, stellar_rail
from .models import (Merchant, Transaction, CreditProfile, Destination, PaymentRequest, PaymentReceipt,
                     SettlementInfo, SettlementStep)
from .settlement import score_risk, run_settlement, compute_fee

app = FastAPI(title="Fasa API", description="Cross-border settlement API for informal trade payments")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # demo only -- lock this down to the dashboard's origin in production
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/merchant", response_model=Merchant)
def get_merchant():
    return data.merchant


@app.get("/api/destinations", response_model=list[Destination])
def get_destinations():
    return data.destinations


@app.get("/api/transactions", response_model=list[Transaction])
def get_transactions():
    return sorted(data.transactions, key=lambda t: t.date, reverse=True)


@app.get("/api/credit", response_model=CreditProfile)
def get_credit_profile():
    return data.credit_profile


@app.get("/api/settlement", response_model=SettlementInfo)
def get_settlement_info():
    """Which rail payments settle on -- useful for checking a deployment is wired to Stellar."""
    rail = stellar_rail.get_rail()
    if rail is None:
        return SettlementInfo(rail="simulated")
    return SettlementInfo(
        rail="stellar-testnet",
        asset=f"{rail.usdc.code}:{rail.usdc.issuer}",
        treasury_account=rail.treasury.public_key,
        ngn_per_usdc=str(stellar_rail.ngn_per_usdc()),
    )


@app.post("/api/payments", response_model=PaymentReceipt)
def send_payment(req: PaymentRequest):
    if req.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than zero")

    destination = next((d for d in data.destinations if d.id == req.destination_id), None)
    if destination is None:
        raise HTTPException(status_code=404, detail="Destination not found")

    if req.amount > data.merchant.balance:
        raise HTTPException(status_code=400, detail="Insufficient balance")

    risk = score_risk(req.amount, destination.currency)
    if risk > 0.9:
        raise HTTPException(status_code=422, detail="Payment flagged for manual review")

    fee = compute_fee(req.amount)
    invoice_no = data.peek_invoice_no()
    rail = stellar_rail.get_rail()

    if rail is None:
        steps, settlement_seconds = run_settlement(req.amount, destination.currency)
        settlement = None
    else:
        usdc_amount = stellar_rail.ngn_to_usdc(req.amount)
        try:
            settlement = rail.pay(destination.id, usdc_amount, memo=invoice_no)
        except stellar_rail.SettlementError as e:
            # Nothing moved on-chain, so nothing is debited or recorded.
            raise HTTPException(status_code=502, detail=f"Settlement failed: {e}") from e
        settlement_seconds = settlement.seconds
        steps = [
            SettlementStep(label="Received", detail="Local currency debited from sender balance"),
            SettlementStep(label="Converted", detail=f"NGN {req.amount:,} converted to {usdc_amount} USDC"),
            SettlementStep(label="Settled", detail=f"USDC paid on Stellar testnet in ledger {settlement.ledger}"),
            SettlementStep(label="Delivered", detail=f"Paid out as {destination.currency} at destination"),
        ]

    tx = Transaction(
        id=f"t{len(data.transactions) + 1}",
        counterparty=destination.name,
        place=destination.place,
        direction="out",
        amount=req.amount,
        date=date.today().isoformat(),
        status="settled",
        invoice_no=data.next_invoice_no(),
        stellar_tx_hash=settlement.tx_hash if settlement else None,
    )
    data.transactions.insert(0, tx)
    data.merchant.balance -= (req.amount + fee)

    return PaymentReceipt(
        transaction=tx,
        fee=fee,
        risk_score=risk,
        settlement_seconds=settlement_seconds,
        steps=steps,
        rail="stellar-testnet" if settlement else "simulated",
        usdc_amount=str(settlement.usdc_amount) if settlement else None,
        stellar_tx_hash=settlement.tx_hash if settlement else None,
        explorer_url=settlement.explorer_url if settlement else None,
    )
