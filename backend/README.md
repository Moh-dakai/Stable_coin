# Fasa API

FastAPI backend for the settlement orchestration layer: receives a payment
request, runs a risk score, settles the USDC hop on the Stellar network
(testnet), and returns a receipt in the merchant's local currency.

## Run locally

pip install -r requirements.txt
python scripts/setup_testnet.py     # optional: enable the Stellar rail (see root README)
uvicorn app.main:app --reload --port 8000

Tests: pip install -r requirements-dev.txt && pytest

Docs at http://localhost:8000/docs

## Endpoints

- GET  /api/merchant       merchant profile + balance
- GET  /api/destinations   available payout counterparties
- GET  /api/transactions   transaction ledger
- GET  /api/credit         trader credit profile
- GET  /api/settlement     active rail (stellar-testnet | simulated), asset, treasury
- POST /api/payments       { destination_id, amount } -> settle a payment

## Notes

Settlement (app/stellar_rail.py): NGN is converted to USDC at a demo rate
(FASA_NGN_PER_USDC), then the treasury account pays USDC on Stellar testnet
to the destination's payout account, with the invoice number as the memo.
If the payment fails nothing is debited or recorded (HTTP 502). Payout
accounts stand in for anchor/off-ramp partners in each market.

Data is in-memory (app/data.py) and resets on restart -- swap for a real DB
and an actual on/off-ramp provider integration when this moves past demo
stage. Risk scoring in app/settlement.py is a placeholder heuristic, not a
real fraud model.
