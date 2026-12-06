# Contributing to Fasa

Thanks for helping build cross-border payments for informal traders. Fasa
settles NGN payments as USDC on Stellar; see the [README](README.md) for the
big picture.

## Picking an issue

- Browse [open issues](https://github.com/Moh-dakai/Stable_coin/issues). Each
  one has a `complexity:` label (trivial / medium / high) and an `area:` label.
- **Ask to be assigned before you start**, and wait for the assignment. Work on
  unassigned issues may not be merged (or counted in Drips Wave cycles).
- Comment early if you're blocked or the scope looks wrong -- that's welcome.

## Local setup

```bash
# backend
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
python scripts/setup_testnet.py --self-issued       # optional: real Stellar testnet rail
uvicorn app.main:app --reload --port 8000

# frontend
cd frontend
npm install
npm run dev
```

Without `backend/.env` the backend runs on the simulated rail, which is fine
for most frontend and backend work.

## Before opening a PR

- Backend: `cd backend && pytest` passes, and new behaviour has tests.
- Frontend: `npx tsc --noEmit` and `npm run lint` pass.
- Keep PRs focused on one issue. Put `Closes #<issue>` in the description.
- Describe what you changed and how you tested it (screenshots for UI).

## Ground rules

- **Testnet only.** Never commit `.env` files or any secret key, and never
  point the app at Stellar mainnet.
- AI tools are fine, but you must understand and have run every line you
  submit. Untested or unexplained generated code will be closed.
- No typo-only or drive-by formatting PRs unless an issue asks for them.
- Be kind in reviews and discussions.

## Reviews

Maintainers aim to review PRs within 72 hours. If a review needs changes,
push to the same branch; please don't open a new PR.
