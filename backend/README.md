# Nivaran AI — FastAPI + SQLite Backend (`backend/`)

Beginner-friendly Python backend for **Nivaran AI** ("From Complaints to Solutions with AI"), supporting all **55 Madhya Pradesh districts** with fictional **DEMO DATA** stored in SQLite (`nivaran_ai.db`).

> **Disclaimer:** Not connected to CM Helpline 181 or any official Madhya Pradesh Government database.

---

## SQLite Database Tables (`database.py`)

1. `districts` — All 55 Madhya Pradesh districts (English, Hindi `name_hi`, division)
2. `departments` — 7 civic departments & categories JSON
3. `complaints` — Registered grievance tickets, masked contact, status, priority, repeat flags
4. `officer_actions` — Audit log of complaint registrations, status changes, and officer notes
5. `preventive_actions` — Officer review decisions (`Pending Review`, `Accepted`, `In Implementation`, `Completed`, `Rejected`) and notes for root-cause clusters

---

## Installation & Execution Instructions

### 1. Prerequisites
Install Python 3.10+ from https://www.python.org/downloads/ (ensure **"Add Python to PATH"** is checked during Windows setup).

### 2. Create Virtual Environment & Install Dependencies
From repository root:
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
```

### 3. Start the FastAPI Server
From repository root:
```powershell
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```
Or from `backend/`:
```powershell
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Once running:
- **Web Dashboard:** http://127.0.0.1:8000/
- **Interactive Swagger API Docs:** http://127.0.0.1:8000/docs
- **Health Check:** http://127.0.0.1:8000/api/health

### Vercel Serverless Deployment Notes
- Root `pyproject.toml` points Vercel to `backend.main:app` (`[tool.vercel] entrypoint = "backend.main:app"`).
- `database.py` automatically resolves SQLite to `/tmp/nivaran_ai.db` when `VERCEL` is set (ephemeral demo storage across cold starts).

---

## Run Automated API Tests

```powershell
cd backend
pytest -v
```

---

## API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check API & SQLite status |
| `GET` | `/api/districts` | List all 55 MP districts with total/resolved/pending/repeat stats |
| `GET` | `/api/departments` | List departments + categories (optional `?district=`) |
| `GET` | `/api/complaints` | List, search (`?search=`), and filter (`district`, `department`, `category`, `status`, `language`, `repeat_only`, `sort`, `limit`, `offset`) |
| `GET` | `/api/complaints/{id}` | Fetch full complaint details & officer actions audit log |
| `GET` | `/api/complaints/{id}/ai-analysis` | Run bilingual NLP classification, keyword extraction & similarity scoring |
| `POST` | `/api/ai/analyze` | Analyze Hindi/English complaint text with explainability & low-confidence review flag |
| `POST` | `/api/complaints` | Register a new demo complaint (masks optional mobile number & generates unique ID) |
| `PATCH` | `/api/complaints/{id}/status` | Update status (`Pending`, `In Progress`, `Escalated`, `Resolved`) & log officer action |
| `GET` | `/api/officer-actions` | List recent officer actions |
| `POST` | `/api/officer-actions` | Add a custom officer action note |
| `GET` | `/api/root-causes` | District-wise clusters, trends, neutral hypotheses + evidence, and before/after intervention trends |
| `PATCH` | `/api/preventive-actions/{id}/review` | Authorized officer review (`Accept`, `In Implementation`, `Completed`, `Reject`) with notes |
| `POST` | `/api/demo/reset` | Restore SQLite demo dataset |
