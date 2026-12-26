## Summary
- What changed and why?

## Truth & Safety Checklist
- [ ] No invented personal facts, education, location, employment, or metrics (`Portfolio/details.txt` / `Portfolio/src/data/portfolio.ts`).
- [ ] No secrets, API keys, tokens, or local database dumps committed.
- [ ] Reduced motion, mobile widths (`320px+`), and keyboard focus states preserved.

## Verification
- [ ] Frontend: `cd Portfolio && npm run verify` (`typecheck`, `lint`, `vitest`, `build`)
- [ ] Backend (if touched): `cd backend && ruff check . && pytest -q`
- [ ] API contract (if touched): `Portfolio/public/portfolio.postman_collection.json` updated
