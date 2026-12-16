# KamaiSetu Build Progress

| # | Prompt | Status | Date |
|---|--------|--------|------|
| 1 | Rules and project setup | passed | 2026-12-16 |
| 2 | Database, login and privacy | passed | 2026-12-16 |
| 3 | Design system and app shell | passed | 2026-12-16 |
| 4 | Onboarding and calculation engine | passed | 2026-12-16 |
| 5 | Earnings and screenshot OCR | passed | 2026-12-16 |
| 6 | Expenses, dashboard and daily card | passed | 2026-12-16 |
| 7 | Order Profitability Advisor (hero feature) | in progress | 2026-12-16 |
| 8 | Dead-mile and waiting-time detector | not started | - |
| 9 | Petrol vs EV simulator | not started | - |
| 10 | Monthly PDF report | not started | - |
| 11 | Heatmap and best shift advisor | not started | - |
| 12 | AI assistant and Hindi | not started | - |
| 13 | Landing page and polish | not started | - |
| 14 | Testing, security, deployment and final audit | not started | - |

## Current step
Prompt 7: Order Profitability Advisor (hero feature) — building Order Check calculation engine, `/api/order-check` endpoints, unit tests (green, yellow, red, zero profit, zero duration), and 3-second mobile-first Order Check UI with animated meter needle.

## What changed (Prompt 6)
- Added `expense_records` and `working_sessions` CRUD, `WhatsAppNotificationProvider` interface (`backend/app/services/notification_service.py`, never claims sent without config), `/api/dashboard` aggregation (preventing actual fuel from double-counting estimated fuel), and 60-day `/api/demo/load` + `/api/demo/clear` (`backend/app/api/routes_dashboard.py`).
- Built `ExpensesPage` (expenses + work sessions + edit/delete/undo) and `DashboardPage` (receipt tear-off animation, Recharts Daily/Weekly/Monthly chart, Daily Profit Card, 60-day demo toggle).
- Verified with `pytest` (`15 passed`), `vitest` (`3 passed`), and `vite build`.

## Next step
Prompt 7: Order Profitability Advisor (hero feature).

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
