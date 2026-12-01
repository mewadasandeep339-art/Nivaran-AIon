"""
Nivaran AI — FastAPI Application (Madhya Pradesh District-Wise Demo API)
------------------------------------------------------------------------
Provides REST endpoints backed by SQLite for:
  - Complaint registration (with privacy masking & unique ID generation)
  - Listing, searching by ID/keyword, sorting, and pagination
  - District-wise (55 MP districts) and department-wise filtering
  - Complete complaint details + officer actions audit trail
  - Status updates (Pending / In Progress / Escalated / Resolved)

Note: Uses fictional DEMO DATA only. Not affiliated with CM Helpline 181.
"""

from __future__ import annotations

import json
import os
import random
import tempfile
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path
from typing import Any, Optional

from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

try:
    from .ai_analyzer import analyze_complaint_text
    from .database import DB_PATH, get_connection, init_db, utc_now_iso
    from .models import (
        AIAnalysisOut,
        AIAnalysisRequest,
        ComplaintCreate,
        ComplaintDetailOut,
        ComplaintOut,
        ComplaintStatusUpdate,
        DepartmentStatsOut,
        DistrictStatsOut,
        OfficerActionCreate,
        OfficerActionOut,
        PreventiveActionReviewRequest,
        RootCauseAnalyticsOut,
        mask_mobile_number,
    )
    from .root_cause_engine import analyze_root_causes
except ImportError:
    from ai_analyzer import analyze_complaint_text
    from database import DB_PATH, get_connection, init_db, utc_now_iso
    from models import (
        AIAnalysisOut,
        AIAnalysisRequest,
        ComplaintCreate,
        ComplaintDetailOut,
        ComplaintOut,
        ComplaintStatusUpdate,
        DepartmentStatsOut,
        DistrictStatsOut,
        OfficerActionCreate,
        OfficerActionOut,
        PreventiveActionReviewRequest,
        RootCauseAnalyticsOut,
        mask_mobile_number,
    )
    from root_cause_engine import analyze_root_causes

ROOT_DIR = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT_DIR / "public"
ALLOWED_STATIC_FILES: dict[str, tuple[str, str]] = {
    "index.html": ("index.html", "text/html; charset=utf-8"),
    "style.css": ("style.css", "text/css; charset=utf-8"),
    "script.js": ("script.js", "application/javascript; charset=utf-8"),
    "mp-config.js": ("mp-config.js", "application/javascript; charset=utf-8"),
}


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize SQLite tables and seed demo records on server startup."""
    init_db(DB_PATH)
    yield


app = FastAPI(
    title="Nivaran AI — Madhya Pradesh Grievance Analytics API (DEMO)",
    description=(
        "FastAPI + SQLite backend for Nivaran AI ('From Complaints to Solutions with AI'). "
        "Contains fictional DEMO DATA for 55 Madhya Pradesh districts. Not connected to CM Helpline 181."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# Configure explicit trusted CORS origins via ALLOWED_ORIGINS env var (no wildcard '*')
DEFAULT_ALLOWED_ORIGINS = [
    "http://127.0.0.1:8000",
    "http://localhost:8000",
    "http://127.0.0.1:8781",
    "http://localhost:8781",
    "https://nivaran-aion.vercel.app",
    "https://nivaran-ai.vercel.app",
]
_raw_origins = os.environ.get("ALLOWED_ORIGINS", "").strip()
_parsed_origins = [
    o.strip().rstrip("/")
    for o in _raw_origins.split(",")
    if o.strip() and o.strip() != "*"
]
_allowed_origins = _parsed_origins or DEFAULT_ALLOWED_ORIGINS

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


@app.middleware("http")
async def add_security_headers(request: Any, call_next: Any) -> Any:
    """Attach baseline HTTP security headers to all API and static responses."""
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    return response


def _serve_frontend_asset(asset_key: str) -> FileResponse:
    """Serve allowlisted frontend static files from public/ (with root fallback) for Vercel & local Uvicorn."""
    filename, media_type = ALLOWED_STATIC_FILES[asset_key]
    public_target = PUBLIC_DIR / filename
    target = public_target if public_target.is_file() else ROOT_DIR / filename
    if not target.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Frontend asset '{filename}' not found.",
        )
    return FileResponse(path=target, media_type=media_type)


@app.get("/", include_in_schema=False)
def serve_index() -> FileResponse:
    return _serve_frontend_asset("index.html")


@app.get("/index.html", include_in_schema=False)
def serve_index_explicit() -> FileResponse:
    return _serve_frontend_asset("index.html")


@app.get("/style.css", include_in_schema=False)
def serve_style_css() -> FileResponse:
    return _serve_frontend_asset("style.css")


@app.get("/script.js", include_in_schema=False)
def serve_script_js() -> FileResponse:
    return _serve_frontend_asset("script.js")


@app.get("/mp-config.js", include_in_schema=False)
def serve_mp_config_js() -> FileResponse:
    return _serve_frontend_asset("mp-config.js")


def _row_to_complaint_out(row: Any) -> dict[str, Any]:
    return {
        "id": row["id"],
        "state": row["state"],
        "district": row["district"],
        "district_hi": row["district_hi"],
        "department": row["department"],
        "category": row["category"],
        "title": row["title"],
        "description": row["description"],
        "language": row["language"],
        "status": row["status"],
        "priority": row["priority"],
        "is_repeat": bool(row["is_repeat"]),
        "repeat_count": row["repeat_count"],
        "filed_date": row["filed_date"],
        "citizen_alias": row["citizen_alias"],
        "masked_contact": row["masked_contact"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def _generate_unique_complaint_id(conn: Any) -> str:
    year_suffix = str(datetime.now().year)[-2:]
    for _ in range(150):
        candidate = f"NIV-MP-{year_suffix}-{random.randint(1000, 9999)}"
        exists = conn.execute("SELECT 1 FROM complaints WHERE id = ?;", (candidate,)).fetchone()
        if not exists:
            return candidate
    return f"NIV-MP-{int(datetime.now().timestamp())}"


@app.get("/api/health")
def health_check() -> dict[str, Any]:
    """Check API & SQLite readiness."""
    with get_connection(DB_PATH) as conn:
        total = conn.execute("SELECT COUNT(*) AS cnt FROM complaints;").fetchone()["cnt"]
        dist_cnt = conn.execute("SELECT COUNT(*) AS cnt FROM districts;").fetchone()["cnt"]
    return {
        "status": "ok",
        "service": "Nivaran AI Backend",
        "state": "Madhya Pradesh",
        "environment": "vercel" if (os.environ.get("VERCEL") or os.environ.get("VERCEL_ENV")) else "local",
        "sqlite_storage": "tmp" if str(DB_PATH).startswith(tempfile.gettempdir()) else "local",
        "districts_configured": dist_cnt,
        "demo_complaints_count": total,
        "demo_notice": "DEMO DATA only — not integrated with CM Helpline 181 or official govt databases.",
    }


@app.get("/api/districts", response_model=list[DistrictStatsOut])
def list_districts() -> list[dict[str, Any]]:
    """Return all 55 Madhya Pradesh districts with complaint statistics."""
    with get_connection(DB_PATH) as conn:
        districts = conn.execute(
            """
            SELECT
                d.id,
                d.name,
                d.name_hi,
                d.division,
                COUNT(c.id) AS total,
                SUM(CASE WHEN c.status = 'Resolved' THEN 1 ELSE 0 END) AS resolved,
                SUM(CASE WHEN c.status != 'Resolved' THEN 1 ELSE 0 END) AS pending,
                SUM(CASE WHEN c.is_repeat = 1 THEN 1 ELSE 0 END) AS repeat
            FROM districts d
            LEFT JOIN complaints c ON c.district_id = d.id
            GROUP BY d.id
            ORDER BY d.id ASC;
            """
        ).fetchall()

        top_dept_rows = conn.execute(
            """
            SELECT c.district_id, dept.name AS dept_name, COUNT(*) AS cnt
            FROM complaints c
            JOIN departments dept ON dept.id = c.department_id
            GROUP BY c.district_id, c.department_id
            ORDER BY cnt DESC;
            """
        ).fetchall()

    top_dept_map: dict[int, str] = {}
    for row in top_dept_rows:
        if row["district_id"] not in top_dept_map:
            top_dept_map[row["district_id"]] = row["dept_name"]

    return [
        {
            "id": r["id"],
            "name": r["name"],
            "name_hi": r["name_hi"],
            "division": r["division"],
            "total": r["total"] or 0,
            "resolved": r["resolved"] or 0,
            "pending": r["pending"] or 0,
            "repeat": r["repeat"] or 0,
            "top_department": top_dept_map.get(r["id"], "—"),
        }
        for r in districts
    ]


@app.get("/api/departments", response_model=list[DepartmentStatsOut])
def list_departments(
    district: Optional[str] = Query(default=None, description="Optional MP district name or 'all'")
) -> list[dict[str, Any]]:
    """Return department statistics and categories, optionally filtered by district."""
    district_filter = None if not district or district == "all" else district.strip()

    with get_connection(DB_PATH) as conn:
        if district_filter:
            rows = conn.execute(
                """
                SELECT
                    dept.id,
                    dept.name,
                    dept.name_hi,
                    dept.categories_json,
                    COUNT(c.id) AS total,
                    SUM(CASE WHEN c.status = 'Resolved' THEN 1 ELSE 0 END) AS resolved,
                    SUM(CASE WHEN c.status != 'Resolved' THEN 1 ELSE 0 END) AS pending,
                    SUM(CASE WHEN c.is_repeat = 1 THEN 1 ELSE 0 END) AS repeat
                FROM departments dept
                LEFT JOIN complaints c
                    ON c.department_id = dept.id
                    AND c.district_id = (SELECT id FROM districts WHERE name = ?)
                GROUP BY dept.id
                ORDER BY dept.id ASC;
                """,
                (district_filter,),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT
                    dept.id,
                    dept.name,
                    dept.name_hi,
                    dept.categories_json,
                    COUNT(c.id) AS total,
                    SUM(CASE WHEN c.status = 'Resolved' THEN 1 ELSE 0 END) AS resolved,
                    SUM(CASE WHEN c.status != 'Resolved' THEN 1 ELSE 0 END) AS pending,
                    SUM(CASE WHEN c.is_repeat = 1 THEN 1 ELSE 0 END) AS repeat
                FROM departments dept
                LEFT JOIN complaints c ON c.department_id = dept.id
                GROUP BY dept.id
                ORDER BY dept.id ASC;
                """
            ).fetchall()

    return [
        {
            "id": r["id"],
            "name": r["name"],
            "name_hi": r["name_hi"],
            "categories": json.loads(r["categories_json"]),
            "total": r["total"] or 0,
            "resolved": r["resolved"] or 0,
            "pending": r["pending"] or 0,
            "repeat": r["repeat"] or 0,
        }
        for r in rows
    ]


@app.get("/api/complaints", response_model=list[ComplaintOut])
def list_complaints(
    search: Optional[str] = Query(default=None, description="Search by Complaint ID or keyword"),
    district: Optional[str] = Query(default=None, description="Filter by MP district name or 'all'"),
    department: Optional[str] = Query(default=None, description="Filter by department or 'all'"),
    category: Optional[str] = Query(default=None, description="Filter by complaint category or 'all'"),
    status_filter: Optional[str] = Query(
        default=None,
        alias="status",
        description="Filter by status ('all', 'open', 'Pending', 'In Progress', 'Escalated', 'Resolved')",
    ),
    language: Optional[str] = Query(default=None, description="Filter by language ('English', 'Hindi', 'all')"),
    repeat_only: bool = Query(default=False, description="Only return repeat complaints"),
    sort: str = Query(default="newest", pattern="^(newest|priority|repeat)$"),
    limit: Optional[int] = Query(default=None, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
) -> list[dict[str, Any]]:
    """List, search, and filter complaints across Madhya Pradesh."""
    clauses: list[str] = []
    params: list[Any] = []

    if district and district != "all":
        clauses.append("d.name = ?")
        params.append("Agar Malwa" if district == "Agar-Malwa" else district.strip())

    if department and department != "all":
        clauses.append("dept.name = ?")
        params.append(department.strip())

    if category and category != "all":
        clauses.append("c.category = ?")
        params.append(category.strip())

    if status_filter and status_filter != "all":
        if status_filter == "open":
            clauses.append("c.status != 'Resolved'")
        else:
            clauses.append("c.status = ?")
            params.append(status_filter.strip())

    if language and language != "all":
        clauses.append("c.language = ?")
        params.append(language.strip())

    if repeat_only:
        clauses.append("c.is_repeat = 1")

    if search and search.strip():
        like_term = f"%{search.strip()}%"
        clauses.append(
            """(
                c.id LIKE ? OR c.title LIKE ? OR c.description LIKE ?
                OR c.category LIKE ? OR c.citizen_alias LIKE ?
                OR d.name LIKE ? OR d.name_hi LIKE ? OR dept.name LIKE ?
            )"""
        )
        params.extend([like_term] * 8)

    where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""

    if sort == "priority":
        order_sql = """
            ORDER BY CASE c.priority WHEN 'High' THEN 3 WHEN 'Medium' THEN 2 ELSE 1 END DESC,
            c.filed_date DESC, c.id DESC
        """
    elif sort == "repeat":
        order_sql = "ORDER BY c.repeat_count DESC, c.filed_date DESC, c.id DESC"
    else:
        order_sql = "ORDER BY c.filed_date DESC, c.created_at DESC, c.id DESC"

    limit_sql = ""
    if limit is not None:
        limit_sql = "LIMIT ? OFFSET ?"
        params.extend([limit, offset])

    sql = f"""
        SELECT
            c.*,
            d.name AS district,
            d.name_hi AS district_hi,
            dept.name AS department
        FROM complaints c
        JOIN districts d ON d.id = c.district_id
        JOIN departments dept ON dept.id = c.department_id
        {where_sql}
        {order_sql}
        {limit_sql};
    """

    with get_connection(DB_PATH) as conn:
        rows = conn.execute(sql, params).fetchall()

    return [_row_to_complaint_out(r) for r in rows]


@app.get("/api/complaints/{complaint_id}", response_model=ComplaintDetailOut)
def get_complaint_detail(complaint_id: str) -> dict[str, Any]:
    """Fetch complete details for a single complaint along with its officer actions log."""
    with get_connection(DB_PATH) as conn:
        row = conn.execute(
            """
            SELECT
                c.*,
                d.name AS district,
                d.name_hi AS district_hi,
                dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id
            WHERE c.id = ?;
            """,
            (complaint_id.strip(),),
        ).fetchone()

        if not row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Complaint '{complaint_id}' not found.",
            )

        actions = conn.execute(
            """
            SELECT id, complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
            FROM officer_actions
            WHERE complaint_id = ?
            ORDER BY id DESC;
            """,
            (complaint_id.strip(),),
        ).fetchall()

    result = _row_to_complaint_out(row)
    result["officer_actions"] = [dict(a) for a in actions]
    return result


@app.post("/api/complaints", response_model=ComplaintOut, status_code=status.HTTP_201_CREATED)
def register_complaint(payload: ComplaintCreate) -> dict[str, Any]:
    """Register a new fictional demo grievance with privacy masking & unique ID generation."""
    now = utc_now_iso()
    masked_contact = mask_mobile_number(payload.mobile_number)
    citizen_alias = payload.citizen_name or "Anonymous Citizen (Demo)"
    title = (
        f"{payload.description[:65]}..."
        if len(payload.description) > 68
        else payload.description
    )
    initial_status = "Escalated" if (payload.priority == "High" and payload.is_repeat) else "Pending"
    repeat_count = 2 if payload.is_repeat else 1

    with get_connection(DB_PATH) as conn:
        dist_row = conn.execute(
            "SELECT id, name, name_hi FROM districts WHERE name = ?;",
            (payload.district,),
        ).fetchone()
        dept_row = conn.execute(
            "SELECT id, name FROM departments WHERE name = ?;",
            (payload.department,),
        ).fetchone()

        if not dist_row or not dept_row:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Madhya Pradesh district or department.",
            )

        complaint_id = _generate_unique_complaint_id(conn)
        conn.execute(
            """
            INSERT INTO complaints (
                id, state, district_id, department_id, category, title, description,
                language, status, priority, is_repeat, repeat_count, filed_date,
                citizen_alias, masked_contact, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            """,
            (
                complaint_id,
                payload.state,
                dist_row["id"],
                dept_row["id"],
                payload.category,
                title,
                payload.description,
                payload.language,
                initial_status,
                payload.priority,
                1 if payload.is_repeat else 0,
                repeat_count,
                payload.filed_date,
                citizen_alias,
                masked_contact,
                now,
                now,
            ),
        )

        conn.execute(
            """
            INSERT INTO officer_actions (
                complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
            ) VALUES (?, 'Complaint Registered', '', ?, ?, 'Citizen Portal (Demo)', ?);
            """,
            (
                complaint_id,
                initial_status,
                f"Registered under {payload.department} ({payload.category}) in {payload.district}.",
                now,
            ),
        )
        conn.commit()

        created = conn.execute(
            """
            SELECT c.*, d.name AS district, d.name_hi AS district_hi, dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id
            WHERE c.id = ?;
            """,
            (complaint_id,),
        ).fetchone()

    return _row_to_complaint_out(created)


@app.patch("/api/complaints/{complaint_id}/status", response_model=ComplaintDetailOut)
def update_complaint_status(complaint_id: str, payload: ComplaintStatusUpdate) -> dict[str, Any]:
    """Update a complaint's status and log an officer_actions audit record."""
    now = utc_now_iso()
    cid = complaint_id.strip()

    with get_connection(DB_PATH) as conn:
        existing = conn.execute("SELECT id, status FROM complaints WHERE id = ?;", (cid,)).fetchone()
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Complaint '{complaint_id}' not found.",
            )

        prev_status = existing["status"]
        conn.execute(
            "UPDATE complaints SET status = ?, updated_at = ? WHERE id = ?;",
            (payload.status, now, cid),
        )

        note = (
            payload.action_note.strip()
            if payload.action_note and payload.action_note.strip()
            else f"Status changed from {prev_status} to {payload.status} (DEMO)."
        )
        conn.execute(
            """
            INSERT INTO officer_actions (
                complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
            ) VALUES (?, 'Status Updated', ?, ?, ?, ?, ?);
            """,
            (cid, prev_status, payload.status, note, payload.officer_role, now),
        )
        conn.commit()

    return get_complaint_detail(cid)


@app.get("/api/officer-actions", response_model=list[OfficerActionOut])
def list_officer_actions(
    complaint_id: Optional[str] = Query(default=None),
    limit: int = Query(default=30, ge=1, le=200),
) -> list[dict[str, Any]]:
    """Return recent officer audit actions."""
    with get_connection(DB_PATH) as conn:
        if complaint_id:
            rows = conn.execute(
                """
                SELECT id, complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
                FROM officer_actions
                WHERE complaint_id = ?
                ORDER BY id DESC
                LIMIT ?;
                """,
                (complaint_id.strip(), limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT id, complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
                FROM officer_actions
                ORDER BY id DESC
                LIMIT ?;
                """,
                (limit,),
            ).fetchall()
    return [dict(r) for r in rows]


@app.post("/api/officer-actions", response_model=OfficerActionOut, status_code=status.HTTP_201_CREATED)
def create_officer_action(payload: OfficerActionCreate) -> dict[str, Any]:
    """Record a custom officer action note for an existing complaint."""
    now = utc_now_iso()
    with get_connection(DB_PATH) as conn:
        existing = conn.execute(
            "SELECT id, status FROM complaints WHERE id = ?;",
            (payload.complaint_id.strip(),),
        ).fetchone()
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Complaint '{payload.complaint_id}' not found.",
            )

        cur = conn.execute(
            """
            INSERT INTO officer_actions (
                complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?);
            """,
            (
                payload.complaint_id.strip(),
                payload.action_type.strip(),
                existing["status"],
                existing["status"],
                payload.action_note.strip(),
                payload.officer_role.strip(),
                now,
            ),
        )
        conn.commit()
        created = conn.execute(
            "SELECT * FROM officer_actions WHERE id = ?;",
            (cur.lastrowid,),
        ).fetchone()
    return dict(created)


@app.post("/api/ai/analyze", response_model=AIAnalysisOut)
def analyze_complaint_endpoint(payload: AIAnalysisRequest) -> dict[str, Any]:
    """Run bilingual (Hindi/English) NLP analysis & similarity detection against SQLite complaints."""
    with get_connection(DB_PATH) as conn:
        rows = conn.execute(
            """
            SELECT c.id, c.title, c.description, c.category, c.status,
                   d.name AS district, dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id;
            """
        ).fetchall()

    corpus = [dict(r) for r in rows]
    district_clean = (
        "Agar Malwa"
        if payload.district and payload.district.strip() == "Agar-Malwa"
        else (payload.district.strip() if payload.district else None)
    )
    return analyze_complaint_text(
        description=payload.description,
        existing_complaints=corpus,
        district=district_clean,
    )


@app.get("/api/complaints/{complaint_id}/ai-analysis", response_model=AIAnalysisOut)
def analyze_existing_complaint(complaint_id: str) -> dict[str, Any]:
    """Run explainable NLP analysis and similarity matching for an existing SQLite complaint."""
    cid = complaint_id.strip()
    with get_connection(DB_PATH) as conn:
        target = conn.execute(
            """
            SELECT c.id, c.title, c.description, c.category, c.status,
                   d.name AS district, dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id
            WHERE c.id = ?;
            """,
            (cid,),
        ).fetchone()
        if not target:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Complaint '{complaint_id}' not found.",
            )

        rows = conn.execute(
            """
            SELECT c.id, c.title, c.description, c.category, c.status,
                   d.name AS district, dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id;
            """
        ).fetchall()

    corpus = [dict(r) for r in rows]
    combined_text = f"{target['title']}. {target['description']}"
    return analyze_complaint_text(
        description=combined_text,
        existing_complaints=corpus,
        district=target["district"],
        exclude_complaint_id=cid,
    )


@app.get("/api/root-causes", response_model=RootCauseAnalyticsOut)
def get_root_cause_analytics(
    district: Optional[str] = Query(default="all", description="MP district name or 'all'")
) -> dict[str, Any]:
    """Analyze recurring clusters, neutral hypotheses with evidence, and intervention trends."""
    with get_connection(DB_PATH) as conn:
        rows = conn.execute(
            """
            SELECT c.id, c.title, c.description, c.category, c.status, c.is_repeat,
                   c.repeat_count, c.filed_date, d.name AS district, dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id;
            """
        ).fetchall()
        saved_rows = conn.execute("SELECT * FROM preventive_actions;").fetchall()

    complaints = [dict(r) for r in rows]
    saved_actions = {r["action_id"]: dict(r) for r in saved_rows}
    district_clean = (
        "Agar Malwa"
        if district and district.strip() == "Agar-Malwa"
        else (district.strip() if district else "all")
    )
    return analyze_root_causes(complaints, saved_actions=saved_actions, district=district_clean)


@app.patch("/api/preventive-actions/{action_id}/review")
def review_preventive_action(action_id: str, payload: PreventiveActionReviewRequest) -> dict[str, Any]:
    """Allow authorized human officers to accept, reject, implement, or complete preventive actions."""
    now = utc_now_iso()
    clean_id = action_id.strip()
    with get_connection(DB_PATH) as conn:
        conn.execute(
            """
            INSERT INTO preventive_actions (
                action_id, district, department, category, status, officer_name, review_note, reviewed_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(action_id) DO UPDATE SET
                status = excluded.status,
                officer_name = excluded.officer_name,
                review_note = excluded.review_note,
                reviewed_at = excluded.reviewed_at,
                updated_at = excluded.updated_at;
            """,
            (
                clean_id,
                payload.district.strip(),
                payload.department.strip(),
                payload.category.strip(),
                payload.status,
                payload.officer_name.strip(),
                payload.review_note.strip(),
                now,
                now,
            ),
        )
        conn.commit()
        updated = conn.execute(
            "SELECT * FROM preventive_actions WHERE action_id = ?;",
            (clean_id,),
        ).fetchone()
    return dict(updated)


@app.post("/api/demo/reset")
def reset_demo_database() -> dict[str, str]:
    """Restore SQLite database back to initial fictional Madhya Pradesh DEMO DATA."""
    init_db(DB_PATH, force_reset=True)
    return {"status": "ok", "message": "SQLite demo dataset restored."}
