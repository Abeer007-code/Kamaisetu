# KamaiSetu (कमाईसेतु)

> *"Har Kamai Ka Asli Hisaab."* — Financial co-pilot for Indian gig delivery partners on Zomato, Swiggy, Blinkit, Zepto, Rapido, and independent delivery.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design and [docs/PROGRESS.md](docs/PROGRESS.md) for build & checklist status.

---

## Prerequisites

- **Node.js** 20+ and **npm** 10+
- **Python** 3.11+
- **Tesseract OCR** (`eng` and `hin` language packs; included automatically in `backend/Dockerfile`)
- **Supabase** project (PostgreSQL + Auth)

---

## Quick Start (Local Development)

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8001
```

> **Note on local ports:** Use port **8001** for the FastAPI backend in local development (`http://localhost:8001`) when port `8000` is blocked or reserved on Windows. Make sure `frontend/.env` has `VITE_API_BASE_URL=http://localhost:8001`.

Run all backend tests:

```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

### 2. Frontend (React + Vite)

In a second terminal:

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173`.

Run frontend tests and production build:

```powershell
cd frontend
npm test
npm run build
```

---

## Environment Variables

### `backend/.env` (never commit)
| Variable | Description |
|---|---|
| `APP_ENV` | `development` or `production` |
| `APP_VERSION` | `0.1.0` |
| `FRONTEND_URL` | Allowed CORS origin (e.g., `https://kamaisetu.vercel.app`) |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) |
| `SUPABASE_JWT_SECRET` | Supabase JWT secret for verifying Bearer tokens |
| `LLM_PROVIDER` | `mock` (default grounded explainer) or `openai` |
| `LLM_API_KEY` | Optional server-side LLM API key (never exposed to frontend) |

### `frontend/.env` (public keys only)
| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | FastAPI backend URL (e.g., `https://kamaisetu-api.onrender.com`) |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key |

---

## Deployment Steps (Owner Approval Required)

1. **Supabase (Database & Auth):**
   - Open Supabase Dashboard -> **SQL Editor** and run in order:
     1. `supabase/migrations/0001_initial_schema.sql`
     2. `supabase/migrations/0002_rls_policies.sql`
     3. `supabase/migrations/0003_seed_platforms.sql`
2. **Render (FastAPI Backend via Docker):**
   - Create a new **Web Service** on Render pointing to `backend/` using `backend/Dockerfile` (includes `tesseract-ocr`, `tesseract-ocr-eng`, `tesseract-ocr-hin`, and `fonts-noto-core`).
   - Set all `backend/.env` environment variables in Render.
   - Health check path: `/api/health`.
3. **Vercel (React Frontend):**
   - Import the repository in Vercel with Root Directory set to `frontend/`.
   - `frontend/vercel.json` handles SPA routing.
   - Set `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`.
