# KamaiSetu Build Progress

| # | Prompt | Status | Date |
|---|--------|--------|------|
| 1 | Rules and project setup | passed | 2026-12-16 |
| 2 | Database, login and privacy | passed | 2026-12-16 |
| 3 | Design system and app shell | passed | 2026-12-16 |
| 4 | Onboarding and calculation engine | passed | 2026-12-16 |
| 5 | Earnings and screenshot OCR | passed | 2026-12-16 |
| 6 | Expenses, dashboard and daily card | in progress | 2026-12-16 |
| 7 | Order Profitability Advisor (hero feature) | not started | - |
| 8 | Dead-mile and waiting-time detector | not started | - |
| 9 | Petrol vs EV simulator | not started | - |
| 10 | Monthly PDF report | not started | - |
| 11 | Heatmap and best shift advisor | not started | - |
| 12 | AI assistant and Hindi | not started | - |
| 13 | Landing page and polish | not started | - |
| 14 | Testing, security, deployment and final audit | not started | - |

## Current step
Prompt 6: Expenses, dashboard and daily card — building expenses & work session CRUD, Recharts dashboard with receipt tear-off profit animation, daily profit card, WhatsApp Business API interface, and 60-day demo data loader/remover.

## What changed (Prompt 5)
- Built swappable `TesseractOcrProvider` (`eng+hin`) + layout-agnostic EN/HI payout parser + SHA-256 `file_hash` and 64-bit perceptual `image_hash` (`backend/app/services/ocr_service.py`).
- Added `/api/earnings/ocr-upload`, `/api/earnings/ocr-confirm`, `/api/earnings/{id}`, `/api/earnings/{id}/duplicate`, and `/api/earnings/summary/overview` (`backend/app/api/routes_earnings.py`).
- Built `EarningsPage` (`frontend/src/pages/EarningsPage.tsx`) with animated scan line, side-by-side OCR review with low-confidence highlights, duplicate warnings, privacy-first image deletion, manual entry, edit, duplicate, delete with undo, filters, and platform breakdown.
- Verified with `pytest` (`13 passed`), `vitest` (`3 passed`), and `vite build`.

## Next step
Prompt 6: Expenses, dashboard and daily card.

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
