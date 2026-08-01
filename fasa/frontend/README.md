# Fasa — Merchant Dashboard

Next.js (App Router, TypeScript, Tailwind v4) prototype for the stablecoin-rails
remittance concept. Stablecoin settlement is intentionally invisible in the UI —
traders only ever see amounts in their own local currency.

## Run locally

npm install
npm run dev

Visit http://localhost:3000

## Pages

- / — Balance, quick actions, recent activity
- /send — Send payment flow (destination -> review -> confirm)
- /transactions — Full ledger with auto-generated invoice numbers
- /credit — Trader score, standing, and credit-eligibility panel

## Data

All data in lib/mock-data.ts is mocked for demo purposes -- swap in real API
calls when wiring up the backend (on/off-ramp, FX, mobile money payout).

## Design

- Colors: deep indigo (#24355E) + warm ochre (#D98D46) on a warm paper
  background -- evokes adire indigo dye and market receipts, not generic
  fintech blue.
- Type: Fraunces (display) + Inter (UI) + IBM Plex Mono (amounts), all
  self-hosted via @fontsource (no external font requests at runtime).
- Signature element: the "ledger" transaction row and the perforated
  .ledger-edge strip, referencing the physical receipts these traders
  already use.
