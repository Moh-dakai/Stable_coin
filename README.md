# Fasa — Stablecoin-Rails Remittance for Informal African Trade

Cross-border trade payments that settle in seconds instead of days, with
stablecoins doing the settlement work invisibly underneath. Traders only
ever see their own local currency.

Settlement runs on **Stellar**: each payment is converted from NGN to USDC
and paid on-chain to the destination market's payout account (testnet for
now). Without Stellar configuration the app falls back to a simulated rail,
so the demo still runs with zero setup.

## Settle on Stellar testnet

```bash
cd backend
pip install -r requirements.txt
python scripts/setup_testnet.py      # creates + funds accounts, opens USDC trustlines, writes backend/.env
```

Then fund the printed treasury account with testnet USDC from
https://faucet.circle.com (network: Stellar Testnet). No faucet handy? Run
`python scripts/setup_testnet.py --force --self-issued` instead to mint a
self-issued test USDC.

Start the app as below. `GET /api/settlement` shows which rail is active, and
every receipt links to its transaction on stellar.expert. The invoice number
is the transaction memo.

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
   amount in Naira, and watch it settle in seconds. The receipt stays in local
   currency; on the Stellar rail it adds a single "View settlement" proof link.
3. **Transactions** (`/transactions`) — the payment you just sent appears at
   the top of the ledger with an auto-generated invoice number.
4. **Trader profile** (`/credit`) — the credit-scoring story: settlement
   history compounding into a working-capital offer.

## How it's built

- **Frontend**: Next.js (App Router) + TypeScript + Tailwind v4, calling the
  backend over a small typed API client (`frontend/lib/api.ts`).
- **Backend**: FastAPI. `POST /api/payments` runs a risk score, settles the
  USDC hop on Stellar (`backend/app/stellar_rail.py`, or the simulated rail in
  `settlement.py` when unconfigured) and returns a receipt in local currency.
- Real: the Stellar USDC payment. Still mocked: the NGN on-ramp and GHS/XOF
  off-ramp (payout accounts stand in for anchor partners), FX rates, the
  ledger (in-memory) and the risk model.

## Project layout

```
fasa/
├── backend/     FastAPI service (settlement, risk scoring, ledger)
├── frontend/    Next.js merchant dashboard
└── docker-compose.yml
```
