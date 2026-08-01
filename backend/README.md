# Fasa API

FastAPI backend simulating the settlement orchestration layer from the pitch:
receives a payment request, runs a risk score, routes it through the
(simulated) stablecoin settlement rail, and returns a receipt -- all in the
merchant's local currency. The word "stablecoin" never reaches the frontend.

## Run locally

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

Docs at http://localhost:8000/docs

## Endpoints

- GET  /api/merchant       merchant profile + balance
- GET  /api/destinations   available payout counterparties
- GET  /api/transactions   transaction ledger
- GET  /api/credit         trader credit profile
- POST /api/payments       { destination_id, amount } -> settle a payment

## Notes

Data is in-memory (app/data.py) and resets on restart -- swap for a real DB
and an actual on/off-ramp provider integration when this moves past demo
stage. Risk scoring in app/settlement.py is a placeholder heuristic, not a
real fraud model.
