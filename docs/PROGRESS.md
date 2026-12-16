# KamaiSetu Build Progress

| # | Prompt | Status | Date |
|---|--------|--------|------|
| 1 | Rules and project setup | passed | 2026-12-16 |
| 2 | Database, login and privacy | passed | 2026-12-16 |
| 3 | Design system and app shell | in progress | 2026-12-16 |
| 4 | Onboarding and calculation engine | not started | - |
| 5 | Earnings and screenshot OCR | not started | - |
| 6 | Expenses, dashboard and daily card | not started | - |
| 7 | Order Profitability Advisor (hero feature) | not started | - |
| 8 | Dead-mile and waiting-time detector | not started | - |
| 9 | Petrol vs EV simulator | not started | - |
| 10 | Monthly PDF report | not started | - |
| 11 | Heatmap and best shift advisor | not started | - |
| 12 | AI assistant and Hindi | not started | - |
| 13 | Landing page and polish | not started | - |
| 14 | Testing, security, deployment and final audit | not started | - |

## Current step
Prompt 3: Design system and app shell — building "The Rider's Meter" design system, reusable components, mobile bottom bar + desktop sidebar, and all app routes.

## What changed (Prompt 2)
- Created ordered Supabase SQL migrations in `/supabase/migrations`: `0001_initial_schema.sql` (12 tables, FK/PK, indexes, check constraints, auto-profile trigger), `0002_rls_policies.sql` (strict `auth.uid()` RLS + aggregate-only zone stats), and `0003_seed_platforms.sql` (Zomato, Swiggy, Blinkit, Zepto, Rapido, Independent).
- Added FastAPI JWT verification (`backend/app/core/security.py`), user-isolated repository (`backend/app/services/repository.py`), and `/api/me`, `/api/profile`, `/api/platforms`, `/api/earnings` endpoints (`backend/app/api/routes_auth_profile.py`).
- Added frontend Supabase Auth (`AuthContext`, `ProtectedRoute`, Login, Register, Forgot/Reset Password, Profile) with EN/HI translations.
- Verified with `pytest` (`5 passed`, proving two accounts cannot read/modify/delete each other's records) and `vitest` (`2 passed`) + `vite build`.

## Next step
Prompt 3: Design system and app shell.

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
