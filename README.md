# KamaiSetu (कमाईसेतु)

> *"Har Kamai Ka Asli Hisaab."* — Financial co-pilot for Indian gig delivery partners on Zomato, Swiggy, Blinkit, Zepto, Rapido, and independent delivery.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design and [docs/PROGRESS.md](docs/PROGRESS.md) for current build status.

---

## Prerequisites

- **Node.js** 20+ and **npm** 10+
- **Python** 3.11+
- **Tesseract OCR** (required for Prompt 5 screenshot OCR; `eng` and `hin` language packs)
- **Supabase** project (required for Prompt 2+ auth & database)

---

## Quick Start (Local Development)

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Run backend tests:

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

Open `http://localhost:5173` in your browser. It calls `GET http://localhost:8000/api/health` and displays **API Connected**.

Run frontend tests and production build:

```powershell
cd frontend
npm test
npm run build
```
