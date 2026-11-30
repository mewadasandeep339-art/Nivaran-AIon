# Nivaran AI — Madhya Pradesh Public Grievance & Root-Cause Analytics Platform

> **"From Complaints to Solutions with AI"**  
> **Target Region:** Madhya Pradesh (All 55 Districts), India  
> **Type:** Hackathon Prototype (`DEMO DATA`)

Nivaran AI is an AI-powered public grievance analytics and decision-support prototype built for **Madhya Pradesh (55 Districts)** with bilingual **English and Hindi (`हिन्दी`)** support. Rather than treating citizen complaints as isolated tickets, Nivaran AI groups recurring complaints into district-level clusters, detects similar complaints using NLP text similarity/embeddings, surfaces **possible systemic root-cause hypotheses** with clickable supporting complaint evidence, and provides an **Authorized Officer Review** workflow to accept, implement, complete, or reject preventive recommendations.

> [!IMPORTANT]
> **DEMO DATA & Non-Affiliation Disclaimer:**  
> All sample complaints, district statistics, notifications, officer notes, and projected intervention trends in this repository are **100% fictional simulated DEMO DATA** created for hackathon demonstration. Nivaran AI does **not** invent official government statistics and is **not connected to CM Helpline 181** or any official Madhya Pradesh Government database.

---

## Table of Contents

1. [Project Architecture](#project-architecture)
2. [Technology Stack](#technology-stack)
3. [Features Documentation](#features-documentation)
4. [Installation & Execution Guide](#installation--execution-guide)
5. [API Documentation](#api-documentation)
6. [Privacy, Security & Ethical AI Guardrails](#privacy-security--ethical-ai-guardrails)
7. [Hackathon Presentation & Demo Walkthrough](#hackathon-presentation--demo-walkthrough)

---

## Project Architecture

```text
+-----------------------------------------------------------------------+
|                    Frontend (public/ — HTML5 + CSS3 + Vanilla JS)      |
|  - public/index.html : Blue & White GovTech Dashboard & Portal        |
|  - public/style.css  : Responsive layout (Desktop / Tablet / Mobile)  |
|  - public/mp-config.js: Centralized 55-District MP Config (EN + HI)   |
|  - public/script.js  : State, Canvas Charts, fetch() API + Fallback   |
+-----------------------------------+-----------------------------------+
                                    | REST / JSON (fetch)
                                    | (Automatic localStorage fallback if offline)
                                    v
+-----------------------------------------------------------------------+
|                Backend (Python FastAPI + SQLite) — backend/           |
|  - main.py             : REST API, CORS, error handling               |
|  - models.py           : Pydantic validation & mobile masking         |
|  - database.py         : SQLite schema (5 tables) & 55-district seed  |
|  - ai_analyzer.py      : Bilingual NLP, keywords, cosine similarity   |
|  - root_cause_engine.py: Clustering, hypotheses, evidence & trends    |
|  - test_api.py         : Automated pytest + FastAPI TestClient suite  |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|                      SQLite Database (nivaran_ai.db)                  |
|  Tables: districts (55) | departments (7) | complaints |              |
|          officer_actions | preventive_actions                         |
+-----------------------------------------------------------------------+
```

---

## Technology Stack

- **Frontend:** Pure **HTML5**, **CSS3** (responsive CSS Grid & Flexbox, Blue & White GovTech theme), **Vanilla JavaScript (ES6+)**, custom **HTML5 `<canvas>`** charts (zero paid APIs, zero frontend framework dependencies).
- **Centralized Geo Config:** `mp-config.js` containing all **55 Madhya Pradesh districts** (Agar Malwa through Vidisha) with English & Hindi names and administrative divisions.
- **Backend API:** **Python 3.10+**, **FastAPI**, **Uvicorn**, **Pydantic v2**.
- **Database:** **SQLite 3** (`backend/nivaran_ai.db`) with foreign keys and relational audit tables (`districts`, `departments`, `complaints`, `officer_actions`, `preventive_actions`).
- **NLP & AI Analysis:** Open-source `scikit-learn` (`TfidfVectorizer` character/word n-grams + cosine similarity) and optional `sentence-transformers` (`paraphrase-multilingual-MiniLM-L12-v2` for Hindi + English embeddings), plus an honest offline browser lexical-cosine fallback when the API server is stopped.
- **Testing:** `pytest` + `httpx` (`fastapi.testclient.TestClient`).

---

## Features Documentation

### 1. Madhya Pradesh State & 55-District Management
- Covers **all 55 districts of Madhya Pradesh** with **English + Hindi (`हिन्दी`)** names and a live language toggle (`EN + हिन्दी`, `English Only`, `हिन्दी Only`).
- **Searchable District Dropdown** (`All Madhya Pradesh` + any of the 55 districts) with keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`).
- Selecting a district isolates KPIs, department analytics, category breakdowns, recurring clusters, root-cause hypotheses, preventive recommendations, and the complaints table to that district.
- **55-District Matrix & Statistics Table** (`Cards` / `Stats Table` toggle) showing Total, Resolved, Pending, Repeat counts, and Resolution % for every district, plus **Top 10 Districts with Recurring Issues**.

### 2. Bilingual Public Grievance Registration Portal
- Fields: State (`Madhya Pradesh` default), searchable 55-district selector, Department, dynamic Complaint Category, Citizen Name *(optional)*, Mobile Number *(optional, automatically masked as `******XXXX`)*, Complaint Date *(blocks future dates)*, Form & Preferred Language (`English` / `Hindi` with live UI label translation), Severity, Recurring flag, and Complaint Description (`12–500` chars).
- Collision-safe **Unique Complaint ID** generation (`NIV-MP-YY-XXXX`), inline validation, and confirmation banner with **Inspect Ticket** and **View in Dashboard** actions.

### 3. Complete Complaint Management System
- Paginated table (`10` / `20` / `50` / `Show All` rows per page) displaying Complaint ID, citizen alias, masked contact, department, district, language, status, priority, and registration date.
- Dedicated **Search by Complaint ID** + global keyword search, multi-filter controls, repeat-complaint row highlighting, inline status updates (`Pending`, `In Progress`, `Escalated`, `Resolved`), CSV export, and SQLite `officer_actions` audit logging.

### 4. Bilingual AI Complaint Analysis (Hindi & English)
- **Analyze with AI** preview in the registration form and inside the **Inspect** modal:
  - Language detection (`English`, `Hindi`, `Hindi + English (Mixed)`)
  - Suggested Department & Category with confidence % and one-click **Apply**
  - Bilingual keyword extraction & short extractive summary
  - Similar complaint detection with percentage **Similarity Score**
  - Explainability bullets + explicit **Needs Human Review** warning on low-confidence (`< 55%`) or ambiguous inputs, plus transparent engine/limitation notes.

### 5. District-Wise Root Cause & Intervention Analytics
- **Recurring Complaint Clusters** grouped by `(district, department, category)` across all 55 districts.
- **District-Wise Complaint Trend** chart + **Frequently Affected Departments & Services** chips.
- **Possible Root Cause Hypotheses** written neutrally (system/process focus — never blaming citizens or staff, never claiming confirmed causes) with clickable **Supporting Complaint Evidence** IDs.
- **Preventive Actions with Priority Explanations** + **Authorized Officer Review** controls (**Accept**, **Implement**, **Complete**, **Reject**, with officer name and review notes), **Action Status Tracker**, and **Before vs. After Intervention** projection chart.

---

## Installation & Execution Guide

### Option A: Run Frontend Only (Zero Setup)
Open `public/index.html` directly in any modern browser, or serve the `public/` folder with any static HTTP server. The dashboard runs using fictional `DEMO DATA` persisted in browser `localStorage`.

### Option B: Run Full Stack Locally (Frontend + FastAPI + SQLite)

#### 1. Install Backend Dependencies
Requires **Python 3.10+**.
```powershell
pip install -r requirements-dev.txt
```

#### 2. Start the FastAPI + SQLite Server (from Repository Root)
```powershell
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```
- Web Dashboard: http://127.0.0.1:8000/
- Swagger API Docs: http://127.0.0.1:8000/docs
- Health Endpoint: http://127.0.0.1:8000/api/health

#### 3. Run Automated Backend Tests
```powershell
pytest backend/test_api.py -v
```

### Option C: Deploy on Vercel (Single Unified Project)
- Frontend static files (`index.html`, `style.css`, `script.js`, `mp-config.js`) live in `public/` so Vercel serves `/` and static assets directly from CDN without conflicting with `pyproject.toml`.
- Root `pyproject.toml` configures `[tool.vercel] entrypoint = "backend.main:app"`, and root `requirements.txt` keeps serverless dependencies lean (`fastapi`, `uvicorn`, `pydantic`).
- `backend/main.py` also serves `public/` assets locally and handles `/api/*` and `/docs`.
- `backend/database.py` automatically uses `/tmp/nivaran_ai.db` on Vercel (since `/var/task` is read-only). Note: `/tmp` SQLite data is ephemeral across serverless cold starts and is intended for DEMO DATA only.
- Optional environment variables in Vercel Project Settings:
  - `ALLOWED_ORIGINS` (comma-separated allowed CORS origins; defaults to `*`)
  - `NIVARAN_DB_PATH` (custom writable database path override if needed)

---

## API Documentation

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API & SQLite health check + demo notice |
| `GET` | `/api/districts` | All 55 MP districts with `total`, `resolved`, `pending`, `repeat` stats |
| `GET` | `/api/departments` | Departments & categories (optional `?district=` filter) |
| `GET` | `/api/complaints` | List/search/filter complaints (`search`, `district`, `department`, `category`, `status`, `language`, `repeat_only`, `sort`, `limit`, `offset`) |
| `GET` | `/api/complaints/{id}` | Full complaint details + `officer_actions` audit trail |
| `POST` | `/api/complaints` | Register grievance with validation, mobile masking & unique ID |
| `PATCH` | `/api/complaints/{id}/status` | Update status (`Pending`, `In Progress`, `Escalated`, `Resolved`) + audit log |
| `GET` | `/api/officer-actions` | List recent officer audit actions |
| `POST` | `/api/officer-actions` | Add custom officer action note |
| `POST` | `/api/ai/analyze` | Bilingual NLP classification, keywords, summary, similarity & review flag |
| `GET` | `/api/complaints/{id}/ai-analysis` | Run explainable NLP analysis on an existing stored complaint |
| `GET` | `/api/root-causes` | Recurring clusters, trends, neutral hypotheses + evidence, & intervention trends |
| `PATCH` | `/api/preventive-actions/{action_id}/review` | Officer review (`Pending Review`, `Accepted`, `In Implementation`, `Completed`, `Rejected`) |
| `POST` | `/api/demo/reset` | Restore SQLite database back to initial fictional DEMO DATA |

---

## Privacy, Security & Ethical AI Guardrails

- **Personal Information Protection:** Citizen Name and Mobile Number are optional. Any entered 10-digit mobile number is masked immediately to `******XXXX` in both Pydantic (`mask_mobile_number`) and JavaScript (`maskMobileNumber`) before saving to SQLite, `localStorage`, UI tables, or CSV exports.
- **SQL Injection & XSS Safety:** All SQLite queries use parameterized `?` bindings; all dynamic frontend DOM strings pass through `escapeHtml()`.
- **Transparent AI Limitations:** AI outputs clearly disclose whether `sentence-transformers`, `scikit-learn` TF-IDF, or the offline browser cosine fallback is active, and flag low-confidence predictions (`< 55%`) for human review.
- **Human-in-the-Loop Policy:** Root-cause cards present neutral systemic hypotheses only (never confirmed causes and never blaming citizens or government employees) and require authorized human officer verification.
- **Production Hardening Note:** Before any real deployment, restrict CORS `allow_origins` to trusted domains, add OAuth2/JWT authentication & RBAC for officer endpoints, and enable HTTPS.

---

## Hackathon Presentation & Demo Walkthrough

See [HACKATHON_GUIDE.md](HACKATHON_GUIDE.md) for the complete 5-minute hackathon pitch deck outline, slide talking points, and step-by-step live demo walkthrough script.
