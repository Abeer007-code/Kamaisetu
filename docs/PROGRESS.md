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
| 12 | AI assistant and Hindi | in progress | 2026-12-16 |
| 13 | Landing page and polish | not started | - |
| 14 | Testing, security, deployment and final audit | not started | - |

## Current step
Prompt 12: AI assistant and Hindi — building server-side structured-summary AI assistant (EN/HI/Hinglish) behind a swappable LLM provider with rate limiting, never inventing numbers on empty accounts, plus full Hindi translation review.

## What changed (Prompt 11)
- Added `Heatmap` APIs (`backend/app/api/routes_heatmap.py`) with configurable simulated Indore zones (never mixed with real observations), filters (platform, time_slot, vehicle_type, date), opt-in anonymised coarse zone contributions, withdrawal & deletion, and strict privacy thresholding (>= 20 observations from >= 5 distinct riders).
- Built `HeatmapPage` (`frontend/src/pages/HeatmapPage.tsx`) using Leaflet + OpenStreetMap (`leaflet`), filter controls, zone cards, insights, and consent controls.
- Verified with `pytest` (`29 passed`), `vitest` (`3 passed`), and `vite build`.

## Next step
Prompt 12: AI assistant and Hindi.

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
