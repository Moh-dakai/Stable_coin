from datetime import date

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from . import data
from .models import Merchant, Transaction, CreditProfile, Destination, PaymentRequest, PaymentReceipt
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

    steps, settlement_seconds = run_settlement(req.amount, destination.currency)
    fee = compute_fee(req.amount)

    tx = Transaction(
        id=f"t{len(data.transactions) + 1}",
        counterparty=destination.name,
        place=destination.place,
        direction="out",
        amount=req.amount,
        date=date.today().isoformat(),
        status="settled",
        invoice_no=data.next_invoice_no(),
    )
    data.transactions.insert(0, tx)
    data.merchant.balance -= (req.amount + fee)

    return PaymentReceipt(
        transaction=tx,
        fee=fee,
        risk_score=risk,
        settlement_seconds=settlement_seconds,
        steps=steps,
    )
