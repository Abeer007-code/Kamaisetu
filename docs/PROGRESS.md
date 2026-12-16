# KamaiSetu Build Progress

| # | Prompt | Status | Date |
|---|--------|--------|------|
| 1 | Rules and project setup | passed | 2026-12-16 |
| 2 | Database, login and privacy | passed | 2026-12-16 |
| 3 | Design system and app shell | passed | 2026-12-16 |
| 4 | Onboarding and calculation engine | passed | 2026-12-16 |
| 5 | Earnings and screenshot OCR | passed | 2026-12-16 |
| 6 | Expenses, dashboard and daily card | passed | 2026-12-16 |
| 7 | Order Profitability Advisor (hero feature) | passed | 2026-12-16 |
| 8 | Dead-mile and waiting-time detector | in progress | 2026-12-16 |
| 9 | Petrol vs EV simulator | not started | - |
| 10 | Monthly PDF report | not started | - |
| 11 | Heatmap and best shift advisor | not started | - |
| 12 | AI assistant and Hindi | not started | - |
| 13 | Landing page and polish | not started | - |
| 14 | Testing, security, deployment and final audit | not started | - |

## Current step
Prompt 8: Dead-mile and waiting-time detector — building backend leak analysis engine, `/api/leaks` endpoints, unit tests matching hand calculations, and animated road timeline UI.

## What changed (Prompt 7)
- Added `evaluate_order` to `backend/app/core/calc_engine.py` (integer paise, green/yellow/red verdicts, zero profit & zero duration edge cases) and `delivery_orders` table + CRUD in `backend/app/services/repository.py`.
- Added `/api/order-check/evaluate`, `/api/order-check/save`, `/api/order-check/history` (`backend/app/api/routes_order_check.py`).
- Built `OrderCheckPage` (`frontend/src/pages/OrderCheckPage.tsx`) with 2-field 3-second input, animated meter needle, Edit Details drawer, history, and honest non-automation disclaimer.
- Verified with `pytest` (`21 passed`), `vitest` (`3 passed`), and `vite build`.

## Next step
Prompt 8: Dead-mile and waiting-time detector.

## Open bugs
None.

## BLOCKED
1. **Run Supabase SQL Migrations (Owner action required):**
   - Open your Supabase project dashboard -> **SQL Editor**.
   - Run the files in `supabase/migrations/` in exact order (oldest first):
     1. `supabase/migrations/0001_initial_schema.sql`
     2. `supabase/migrations/0002_rls_policies.sql`
     3. `supabase/migrations/0003_seed_platforms.sql`
2. **Configure Environment Files (Owner action required for live Supabase):**
   - Copy `backend/.env.example` to `backend/.env` and set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_JWT_SECRET`.
   - Copy `frontend/.env.example` to `frontend/.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (never put secret keys in `frontend/.env`).
