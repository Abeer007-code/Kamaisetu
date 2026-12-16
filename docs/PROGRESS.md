# KamaiSetu Build Progress

| # | Prompt | Status | Date |
|---|--------|--------|------|
| 1 | Rules and project setup | passed | 2026-12-16 |
| 2 | Database, login and privacy | passed | 2026-12-16 |
| 3 | Design system and app shell | passed | 2026-12-16 |
| 4 | Onboarding and calculation engine | passed | 2026-12-16 |
| 5 | Earnings and screenshot OCR | in progress | 2026-12-16 |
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
Prompt 5: Earnings and screenshot OCR — building swappable Tesseract OCR (English + Hindi), duplicate detection (SHA-256 file hash + perceptual image hash + platform/date/amount), review/confirm UI, and multi-app earnings history.

## What changed (Prompt 4)
- Built single-source-of-truth backend calculation engine (`backend/app/core/calc_engine.py`) with all money math in integer paise, including gross (no double-counting incentives/bonuses), petrol & EV energy cost, daily maintenance & mobile data allocation, operating profit, net hourly (`None` when hours=0), expense %, and separate waiting opportunity cost.
- Added swappable `FuelPriceProvider` (`backend/app/services/fuel_price.py`) with manual fallback + last updated timestamp.
- Added `/api/vehicle`, `/api/fuel-price`, `/api/calculate-preview` (`backend/app/api/routes_onboarding.py`) and `vehicle_details` persistence.
- Built `OnboardingPage` and `SettingsPage` in frontend with live backend cost preview.
- Verified with `pytest` (`11 passed`, including ₹950 - ₹210 - ₹50 - ₹10 = ₹680), `vitest` (`3 passed`), and `vite build`.

## Next step
Prompt 5: Earnings and screenshot OCR.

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
