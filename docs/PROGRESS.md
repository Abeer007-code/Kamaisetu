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
| 8 | Dead-mile and waiting-time detector | passed | 2026-12-16 |
| 9 | Petrol vs EV simulator | passed | 2026-12-16 |
| 10 | Monthly PDF report | in progress | 2026-12-16 |
| 11 | Heatmap and best shift advisor | not started | - |
| 12 | AI assistant and Hindi | not started | - |
| 13 | Landing page and polish | not started | - |
| 14 | Testing, security, deployment and final audit | not started | - |

## Current step
Prompt 10: Monthly PDF report — installing ReportLab, building PDF generator with embedded ₹/Devanagari font, exact disclaimer, demo-data watermark, report history, and ReportsPage UI.

## What changed (Prompt 9)
- Added `simulate_ev_comparison` to `backend/app/core/calc_engine.py` comparing current petrol, electric scooter, rented EV, and owned EV in integer paise, with break-even months and clear non-break-even messaging.
- Added `/api/ev-simulator/compare` (`backend/app/api/routes_ev.py`) and tests (`backend/tests/test_ev_simulator.py`) covering saving and non-saving cases.
- Built `EvSimulatorPage` (`frontend/src/pages/EvSimulatorPage.tsx`) with labeled sample assumptions, animated parallel-roads cost race, and Recharts stacked breakdown.
- Verified with `pytest` (`26 passed`), `vitest` (`3 passed`), and `vite build`.

## Next step
Prompt 10: Monthly PDF report.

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
