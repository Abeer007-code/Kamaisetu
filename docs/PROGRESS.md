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
| 10 | Monthly PDF report | passed | 2026-12-16 |
| 11 | Heatmap and best shift advisor | passed | 2026-12-16 |
| 12 | AI assistant and Hindi | passed | 2026-12-16 |
| 13 | Landing page and polish | in progress | 2026-12-16 |
| 14 | Testing, security, deployment and final audit | not started | - |

## Current step
Prompt 13: Landing page and polish — building the rich KamaiSetu landing page with live interactive payout/distance demo, 7 modules showcase, supported platforms (no partnership implied), privacy promises, one-click judge demo account, lazy-loaded routes for faster load, and full UI polish.

## What changed (Prompt 12)
- Built grounded AI assistant (`backend/app/services/assistant_service.py`, `backend/app/api/routes_assistant.py`) computing all numbers server-side from user records, swappable LLM provider, per-user rate limiter (429), and zero made-up figures on empty accounts.
- Built `AssistantPage` (`frontend/src/pages/AssistantPage.tsx`) with Auto/EN/HI/Hinglish selector and 7 suggested question chips.
- Verified with `pytest` (`32 passed`), `vitest` (`3 passed`), and `vite build`.

## Next step
Prompt 13: Landing page and polish.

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
