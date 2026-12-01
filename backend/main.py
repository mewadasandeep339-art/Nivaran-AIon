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
import logging
import os
import random
import sqlite3
import tempfile
from collections.abc import Awaitable, Callable
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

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
    from .security import (
        escape_like_pattern,
        parse_allowed_origins,
        rate_limit_dependency,
        strip_control_chars,
        validate_complaint_id,
    )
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
    from security import (
        escape_like_pattern,
        parse_allowed_origins,
        rate_limit_dependency,
        strip_control_chars,
        validate_complaint_id,
    )

logger = logging.getLogger("nivaran_ai")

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

# Configure explicit trusted CORS origins via ALLOWED_ORIGINS env var (never '*')
_allowed_origins = parse_allowed_origins()

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


@app.middleware("http")
async def add_security_headers(
    request: Request,
    call_next: Callable[[Request], Awaitable[Response]],
) -> Response:
    """Attach baseline HTTP security headers to all API and static responses."""
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    if os.environ.get("VERCEL") or os.environ.get("VERCEL_ENV"):
        response.headers.setdefault("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload")
    if request.url.path.startswith("/api/"):
        response.headers.setdefault("Cache-Control", "no-store")
    return response


@app.exception_handler(sqlite3.Error)
async def handle_sqlite_error(_request: Request, exc: sqlite3.Error) -> JSONResponse:
    """Mask database internals while logging server-side details."""
    logger.exception("Database operation failed: %s", type(exc).__name__)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Database error occurred. Please retry later."},
    )


@app.exception_handler(Exception)
async def handle_unexpected_error(_request: Request, exc: Exception) -> JSONResponse:
    """Prevent internal stack traces or file paths from leaking in error responses."""
    logger.exception("Unhandled error: %s", type(exc).__name__)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred."},
    )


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


def _row_to_complaint_out(row: sqlite3.Row) -> dict[str, object]:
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


def _generate_unique_complaint_id(conn: sqlite3.Connection) -> str:
    year_suffix = str(datetime.now().year)[-2:]
    for _ in range(150):
        candidate = f"NIV-MP-{year_suffix}-{random.randint(1000, 9999)}"
        exists = conn.execute("SELECT 1 FROM complaints WHERE id = ?;", (candidate,)).fetchone()
        if not exists:
            return candidate
    return f"NIV-MP-{int(datetime.now().timestamp())}"


@app.get("/api/health")
def health_check() -> dict[str, object]:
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
def list_districts() -> list[dict[str, object]]:
    """Return all 55 Madhya Pradesh districts with complaint statistics."""
    with get_connection(DB_PATH) as conn:
        districts = conn.execute(
            """
            SELECT d.id, d.name, d.name_hi, d.division,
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
        top_dept_map.setdefault(row["district_id"], row["dept_name"])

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
    district: str | None = Query(default=None, max_length=80, description="Optional MP district name or 'all'")
) -> list[dict[str, object]]:
    """Return department statistics and categories, optionally filtered by district."""
    clean_dist = strip_control_chars(district) if district else ""
    district_filter = None if not clean_dist or clean_dist == "all" else clean_dist
    join_filter = "AND c.district_id = (SELECT id FROM districts WHERE name = ?)" if district_filter else ""
    sql = f"""
        SELECT dept.id, dept.name, dept.name_hi, dept.categories_json,
               COUNT(c.id) AS total,
               SUM(CASE WHEN c.status = 'Resolved' THEN 1 ELSE 0 END) AS resolved,
               SUM(CASE WHEN c.status != 'Resolved' THEN 1 ELSE 0 END) AS pending,
               SUM(CASE WHEN c.is_repeat = 1 THEN 1 ELSE 0 END) AS repeat
        FROM departments dept
        LEFT JOIN complaints c ON c.department_id = dept.id {join_filter}
        GROUP BY dept.id
        ORDER BY dept.id ASC;
    """
    with get_connection(DB_PATH) as conn:
        rows = conn.execute(sql, (district_filter,) if district_filter else ()).fetchall()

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


def _build_complaint_where_clause(
    search: str | None,
    district: str | None,
    department: str | None,
    category: str | None,
    status_filter: str | None,
    language: str | None,
    repeat_only: bool,
) -> tuple[str, list[str | int]]:
    """Build parameterized WHERE clause and bound parameter list for complaint queries."""
    clauses: list[str] = []
    params: list[str | int] = []

    if district and district != "all":
        clean = strip_control_chars(district)
        clauses.append("d.name = ?")
        params.append("Agar Malwa" if clean == "Agar-Malwa" else clean)
    if department and department != "all":
        clauses.append("dept.name = ?")
        params.append(strip_control_chars(department))
    if category and category != "all":
        clauses.append("c.category = ?")
        params.append(strip_control_chars(category))
    if status_filter and status_filter != "all":
        if status_filter == "open":
            clauses.append("c.status != 'Resolved'")
        else:
            clauses.append("c.status = ?")
            params.append(strip_control_chars(status_filter))
    if language and language != "all":
        clauses.append("c.language = ?")
        params.append(strip_control_chars(language))
    if repeat_only:
        clauses.append("c.is_repeat = 1")

    clean_search = strip_control_chars(search) if search else ""
    if clean_search:
        like_term = f"%{escape_like_pattern(clean_search)}%"
        clauses.append(
            "(c.id LIKE ? ESCAPE '\\' OR c.title LIKE ? ESCAPE '\\' "
            "OR c.description LIKE ? ESCAPE '\\' OR c.category LIKE ? ESCAPE '\\' "
            "OR c.citizen_alias LIKE ? ESCAPE '\\' OR d.name LIKE ? ESCAPE '\\' "
            "OR d.name_hi LIKE ? ESCAPE '\\' OR dept.name LIKE ? ESCAPE '\\')"
        )
        params.extend([like_term] * 8)

    return (f"WHERE {' AND '.join(clauses)}" if clauses else ""), params


def _complaint_order_sql(sort: str) -> str:
    if sort == "priority":
        return "ORDER BY CASE c.priority WHEN 'High' THEN 3 WHEN 'Medium' THEN 2 ELSE 1 END DESC, c.filed_date DESC, c.id DESC"
    if sort == "repeat":
        return "ORDER BY c.repeat_count DESC, c.filed_date DESC, c.id DESC"
    return "ORDER BY c.filed_date DESC, c.created_at DESC, c.id DESC"


@app.get("/api/complaints", response_model=list[ComplaintOut])
def list_complaints(
    search: str | None = Query(default=None, max_length=120, description="Search by Complaint ID or keyword"),
    district: str | None = Query(default=None, max_length=80, description="Filter by MP district name or 'all'"),
    department: str | None = Query(default=None, max_length=80, description="Filter by department or 'all'"),
    category: str | None = Query(default=None, max_length=100, description="Filter by complaint category or 'all'"),
    status_filter: str | None = Query(
        default=None,
        alias="status",
        max_length=32,
        description="Filter by status ('all', 'open', 'Pending', 'In Progress', 'Escalated', 'Resolved')",
    ),
    language: str | None = Query(default=None, max_length=20, description="Filter by language ('English', 'Hindi', 'all')"),
    repeat_only: bool = Query(default=False, description="Only return repeat complaints"),
    sort: str = Query(default="newest", pattern="^(newest|priority|repeat)$"),
    limit: int | None = Query(default=None, ge=1, le=500),
    offset: int = Query(default=0, ge=0, le=10000),
) -> list[dict[str, object]]:
    """List, search, and filter complaints across Madhya Pradesh."""
    where_sql, params = _build_complaint_where_clause(
        search, district, department, category, status_filter, language, repeat_only
    )
    order_sql = _complaint_order_sql(sort)
    limit_sql = "LIMIT ? OFFSET ?" if limit is not None else ""
    if limit is not None:
        params.extend([limit, offset])

    sql = f"""
        SELECT c.*, d.name AS district, d.name_hi AS district_hi, dept.name AS department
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
def get_complaint_detail(complaint_id: str) -> dict[str, object]:
    """Fetch complete details for a single complaint along with its officer actions log."""
    cid = validate_complaint_id(complaint_id)
    with get_connection(DB_PATH) as conn:
        row = conn.execute(
            """
            SELECT c.*, d.name AS district, d.name_hi AS district_hi, dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id
            WHERE c.id = ?;
            """,
            (cid,),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

        actions = conn.execute(
            """
            SELECT id, complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
            FROM officer_actions
            WHERE complaint_id = ?
            ORDER BY id DESC;
            """,
            (cid,),
        ).fetchall()

    result = _row_to_complaint_out(row)
    result["officer_actions"] = [dict(a) for a in actions]
    return result


def _insert_complaint_and_audit(
    conn: sqlite3.Connection,
    payload: ComplaintCreate,
    district_id: int,
    department_id: int,
    now: str,
) -> sqlite3.Row:
    """Insert a validated complaint row and initial audit entry inside a transaction."""
    complaint_id = _generate_unique_complaint_id(conn)
    title = f"{payload.description[:65]}..." if len(payload.description) > 68 else payload.description
    initial_status = "Escalated" if (payload.priority == "High" and payload.is_repeat) else "Pending"

    conn.execute(
        """
        INSERT INTO complaints (
            id, state, district_id, department_id, category, title, description,
            language, status, priority, is_repeat, repeat_count, filed_date,
            citizen_alias, masked_contact, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        """,
        (
            complaint_id, payload.state, district_id, department_id, payload.category,
            title, payload.description, payload.language, initial_status, payload.priority,
            1 if payload.is_repeat else 0, 2 if payload.is_repeat else 1, payload.filed_date,
            payload.citizen_name or "Anonymous Citizen (Demo)", mask_mobile_number(payload.mobile_number), now, now,
        ),
    )
    conn.execute(
        """
        INSERT INTO officer_actions (
            complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
        ) VALUES (?, 'Complaint Registered', '', ?, ?, 'Citizen Portal (Demo)', ?);
        """,
        (complaint_id, initial_status, f"Registered under {payload.department} ({payload.category}) in {payload.district}.", now),
    )
    conn.commit()
    return conn.execute(
        """
        SELECT c.*, d.name AS district, d.name_hi AS district_hi, dept.name AS department
        FROM complaints c
        JOIN districts d ON d.id = c.district_id
        JOIN departments dept ON dept.id = c.department_id
        WHERE c.id = ?;
        """,
        (complaint_id,),
    ).fetchone()


@app.post(
    "/api/complaints",
    response_model=ComplaintOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit_dependency("write"))],
)
def register_complaint(payload: ComplaintCreate) -> dict[str, object]:
    """Register a new fictional demo grievance with privacy masking & unique ID generation."""
    with get_connection(DB_PATH) as conn:
        dist_row = conn.execute("SELECT id FROM districts WHERE name = ?;", (payload.district,)).fetchone()
        dept_row = conn.execute("SELECT id FROM departments WHERE name = ?;", (payload.department,)).fetchone()
        if not dist_row or not dept_row:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Madhya Pradesh district or department.")
        created = _insert_complaint_and_audit(conn, payload, dist_row["id"], dept_row["id"], utc_now_iso())
    return _row_to_complaint_out(created)


@app.patch(
    "/api/complaints/{complaint_id}/status",
    response_model=ComplaintDetailOut,
    dependencies=[Depends(rate_limit_dependency("write"))],
)
def update_complaint_status(complaint_id: str, payload: ComplaintStatusUpdate) -> dict[str, object]:
    """Update a complaint's status and log an officer_actions audit record."""
    now = utc_now_iso()
    cid = validate_complaint_id(complaint_id)
    role = payload.officer_role or "District Nodal Officer (Demo)"

    with get_connection(DB_PATH) as conn:
        existing = conn.execute("SELECT id, status FROM complaints WHERE id = ?;", (cid,)).fetchone()
        if not existing:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

        prev_status = existing["status"]
        note = payload.action_note or f"Status changed from {prev_status} to {payload.status} (DEMO)."
        conn.execute("UPDATE complaints SET status = ?, updated_at = ? WHERE id = ?;", (payload.status, now, cid))
        conn.execute(
            """
            INSERT INTO officer_actions (
                complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
            ) VALUES (?, 'Status Updated', ?, ?, ?, ?, ?);
            """,
            (cid, prev_status, payload.status, note, role, now),
        )
        conn.commit()
    return get_complaint_detail(cid)


@app.get("/api/officer-actions", response_model=list[OfficerActionOut])
def list_officer_actions(
    complaint_id: str | None = Query(default=None, max_length=40),
    limit: int = Query(default=30, ge=1, le=200),
) -> list[dict[str, object]]:
    """Return recent officer audit actions."""
    cid = validate_complaint_id(complaint_id) if complaint_id else None
    with get_connection(DB_PATH) as conn:
        if cid:
            rows = conn.execute(
                """
                SELECT id, complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
                FROM officer_actions WHERE complaint_id = ? ORDER BY id DESC LIMIT ?;
                """,
                (cid, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT id, complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
                FROM officer_actions ORDER BY id DESC LIMIT ?;
                """,
                (limit,),
            ).fetchall()
    return [dict(r) for r in rows]


@app.post(
    "/api/officer-actions",
    response_model=OfficerActionOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit_dependency("write"))],
)
def create_officer_action(payload: OfficerActionCreate) -> dict[str, object]:
    """Record a custom officer action note for an existing complaint."""
    now = utc_now_iso()
    with get_connection(DB_PATH) as conn:
        existing = conn.execute("SELECT id, status FROM complaints WHERE id = ?;", (payload.complaint_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

        cur = conn.execute(
            """
            INSERT INTO officer_actions (
                complaint_id, action_type, previous_status, new_status, action_note, officer_role, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?);
            """,
            (payload.complaint_id, payload.action_type, existing["status"], existing["status"], payload.action_note, payload.officer_role, now),
        )
        conn.commit()
        created = conn.execute("SELECT * FROM officer_actions WHERE id = ?;", (cur.lastrowid,)).fetchone()
    return dict(created)


@app.post("/api/ai/analyze", response_model=AIAnalysisOut, dependencies=[Depends(rate_limit_dependency("ai"))])
def analyze_complaint_endpoint(payload: AIAnalysisRequest) -> dict[str, object]:
    """Run bilingual (Hindi/English) NLP analysis & similarity detection against SQLite complaints."""
    with get_connection(DB_PATH) as conn:
        rows = conn.execute(
            """
            SELECT c.id, c.title, c.description, c.category, c.status, d.name AS district, dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id;
            """
        ).fetchall()
    return analyze_complaint_text(description=payload.description, existing_complaints=[dict(r) for r in rows], district=payload.district)


@app.get(
    "/api/complaints/{complaint_id}/ai-analysis",
    response_model=AIAnalysisOut,
    dependencies=[Depends(rate_limit_dependency("ai"))],
)
def analyze_existing_complaint(complaint_id: str) -> dict[str, object]:
    """Run explainable NLP analysis and similarity matching for an existing SQLite complaint."""
    cid = validate_complaint_id(complaint_id)
    with get_connection(DB_PATH) as conn:
        target = conn.execute(
            """
            SELECT c.id, c.title, c.description, c.category, c.status, d.name AS district, dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id
            WHERE c.id = ?;
            """,
            (cid,),
        ).fetchone()
        if not target:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

        rows = conn.execute(
            """
            SELECT c.id, c.title, c.description, c.category, c.status, d.name AS district, dept.name AS department
            FROM complaints c
            JOIN districts d ON d.id = c.district_id
            JOIN departments dept ON dept.id = c.department_id;
            """
        ).fetchall()

    combined_text = f"{target['title']}. {target['description']}"
    return analyze_complaint_text(
        description=combined_text,
        existing_complaints=[dict(r) for r in rows],
        district=target["district"],
        exclude_complaint_id=cid,
    )


@app.get("/api/root-causes", response_model=RootCauseAnalyticsOut)
def get_root_cause_analytics(
    district: str | None = Query(default="all", max_length=80, description="MP district name or 'all'")
) -> dict[str, object]:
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

    clean = strip_control_chars(district) if district else "all"
    district_clean = "Agar Malwa" if clean == "Agar-Malwa" else (clean or "all")
    return analyze_root_causes(
        [dict(r) for r in rows],
        saved_actions={r["action_id"]: dict(r) for r in saved_rows},
        district=district_clean,
    )


@app.patch("/api/preventive-actions/{action_id}/review", dependencies=[Depends(rate_limit_dependency("write"))])
def review_preventive_action(action_id: str, payload: PreventiveActionReviewRequest) -> dict[str, object]:
    """Allow authorized human officers to accept, reject, implement, or complete preventive actions."""
    now = utc_now_iso()
    clean_id = strip_control_chars(action_id)[:120]
    if len(clean_id) < 3:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid action_id format.")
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
                clean_id, payload.district, payload.department, payload.category,
                payload.status, payload.officer_name, payload.review_note, now, now,
            ),
        )
        conn.commit()
        updated = conn.execute("SELECT * FROM preventive_actions WHERE action_id = ?;", (clean_id,)).fetchone()
    return dict(updated)


@app.post("/api/demo/reset", dependencies=[Depends(rate_limit_dependency("write"))])
def reset_demo_database() -> dict[str, str]:
    """Restore SQLite database back to initial fictional Madhya Pradesh DEMO DATA."""
    init_db(DB_PATH, force_reset=True)
    return {"status": "ok", "message": "SQLite demo dataset restored."}
