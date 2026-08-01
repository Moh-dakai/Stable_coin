# Fasa — Stablecoin-Rails Remittance for Informal African Trade

Cross-border trade payments that settle in seconds instead of days, with
stablecoins doing the settlement work invisibly underneath. Traders only
ever see their own local currency.

## Run it (one command)

```bash
docker compose up --build
```

Then open **http://localhost:3000**. The API docs are at
**http://localhost:8000/docs**.

First build takes a few minutes (installing dependencies); after that,
`docker compose up` starts in seconds.

## Run it without Docker

Two terminals:

```bash
# terminal 1 — backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# terminal 2 — frontend
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## What to click through

1. **Overview** (`/`) — balance, recent activity
2. **Send payment** (`/send`) — pick a counterparty in Accra or Cotonou, send an
   amount in Naira, and watch it settle in seconds. The receipt never mentions
   stablecoins or wallets — that's the point.
3. **Transactions** (`/transactions`) — the payment you just sent appears at
   the top of the ledger with an auto-generated invoice number.
4. **Trader profile** (`/credit`) — the credit-scoring story: settlement
   history compounding into a working-capital offer.

## How it's built

- **Frontend**: Next.js (App Router) + TypeScript + Tailwind v4, calling the
  backend over a small typed API client (`frontend/lib/api.ts`).
- **Backend**: FastAPI. `POST /api/payments` runs a risk score, simulates the
  stablecoin settlement hop, and returns a receipt in local currency.
- Both are mocked/simulated for demo purposes — see each service's own
  README for what's real vs. stubbed and what a production build needs
  (real on/off-ramp provider, a database, real risk model, etc).

## Project layout

```
fasa/
├── backend/     FastAPI service (settlement, risk scoring, ledger)
├── frontend/    Next.js merchant dashboard
└── docker-compose.yml
```
