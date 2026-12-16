# KamaiSetu Build Progress

| # | Prompt | Status | Date |
|---|--------|--------|------|
| 1 | Rules and project setup | passed | 2026-12-16 |
| 2 | Database, login and privacy | passed | 2026-12-16 |
| 3 | Design system and app shell | passed | 2026-12-16 |
| 4 | Onboarding and calculation engine | in progress | 2026-12-16 |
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
Prompt 4: Onboarding and calculation engine — building the single-source-of-truth backend calculation engine (integer paise), fuel price provider interface, unit tests, and onboarding/settings UI.

## What changed (Prompt 3)
- Built "The Rider's Meter" design system in `frontend/src/components/ui/` (`BrandLogo`, `Button`, `Input`, `Select`, `Card`, `LaneDivider`, `MoneyFigure`, `StatusBadge`, `ChartWrapper`, `Drawer`, `ToastProvider`, `Skeleton`, `EmptyState`).
- Added `ThemeContext` (light/dark), `formatINR` (`en-IN`) and `formatDateIST` (`DD/MM/YYYY`, `Asia/Kolkata`), and `MotionConfig reducedMotion="user"`.
- Built responsive `AppShell` with desktop navy sidebar (`#14213D`), mobile top header, fixed mobile 5-tab bottom bar (Home, Earnings, raised Order Check, Insights, Profile), and mobile slide-over drawer so all 14+ routes are reachable at 360px and desktop.
- Verified with `vitest` (`3 passed`) and `tsc -b && vite build` (0 errors).

## Next step
Prompt 4: Onboarding and calculation engine.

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
