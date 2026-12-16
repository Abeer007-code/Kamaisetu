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
| 11 | Heatmap and best shift advisor | in progress | 2026-12-16 |
| 12 | AI assistant and Hindi | not started | - |
| 13 | Landing page and polish | not started | - |
| 14 | Testing, security, deployment and final audit | not started | - |

## Current step
Prompt 11: Heatmap and best shift advisor — building Leaflet + OpenStreetMap net-profit heatmap for Indore, privacy-thresholded real zone aggregates (>= 20 obs, >= 5 riders), opt-in anonymised contribution/withdrawal/deletion, and filterable shift advisor.

## What changed (Prompt 10)
- Built ReportLab PDF generator (`backend/app/services/pdf_service.py`) with embedded Unicode font support (`Nirmala.ttc`/Noto/DejaVu for `₹` & Devanagari), KamaiSetu branding, exact disclaimer, and `"DEMO DATA INCLUDED"` watermark.
- Added `/api/reports/preview`, `/api/reports/download`, and `/api/reports/history` (`backend/app/api/routes_reports.py`) using the same aggregation as the dashboard.
- Built `ReportsPage` (`frontend/src/pages/ReportsPage.tsx`) with month selector, preview card, PDF download, and report history.
- Verified with `pytest` (`27 passed`), `vitest` (`3 passed`), and `vite build`.

## Next step
Prompt 11: Heatmap and best shift advisor.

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
