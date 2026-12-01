"""
Automated API tests for Nivaran AI FastAPI + SQLite backend.
Run with: pytest -v
"""

from __future__ import annotations

from datetime import date, timedelta
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

try:
    from backend import database, main, security
except ImportError:
    import database
    import main
    import security


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    """Use an isolated temporary SQLite database and fresh rate limiter for each test run."""
    temp_db = tmp_path / "test_nivaran.db"
    monkeypatch.setattr(database, "DB_PATH", temp_db)
    monkeypatch.setattr(main, "DB_PATH", temp_db)
    security.rate_limiter.reset()
    database.init_db(temp_db, force_reset=True)
    with TestClient(main.app) as test_client:
        yield test_client


def test_frontend_static_routes_served(client: TestClient) -> None:
    for route, expected_type in [
        ("/", "text/html"),
        ("/index.html", "text/html"),
        ("/style.css", "text/css"),
        ("/script.js", "application/javascript"),
        ("/mp-config.js", "application/javascript"),
        ("/docs", "text/html"),
        ("/openapi.json", "application/json"),
    ]:
        resp = client.get(route)
        assert resp.status_code == 200
        assert expected_type in resp.headers.get("content-type", "")


def test_health_and_55_districts(client: TestClient) -> None:
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["districts_configured"] == 55
    assert health.headers.get("x-content-type-options") == "nosniff"
    assert health.headers.get("x-frame-options") == "DENY"

    preflight = client.options(
        "/api/health",
        headers={
            "Origin": "https://nivaran-aion.vercel.app",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert preflight.status_code == 200
    assert preflight.headers.get("access-control-allow-origin") == "https://nivaran-aion.vercel.app"

    districts = client.get("/api/districts")
    assert districts.status_code == 200
    data = districts.json()
    assert len(data) == 55
    assert all(d["total"] >= 1 for d in data)


def test_departments_and_filtering(client: TestClient) -> None:
    all_depts = client.get("/api/departments")
    assert all_depts.status_code == 200
    assert len(all_depts.json()) == 7

    bhopal_depts = client.get("/api/departments", params={"district": "Bhopal"})
    assert bhopal_depts.status_code == 200
    water = next(d for d in bhopal_depts.json() if d["name"] == "Water Supply")
    assert water["total"] >= 2


def test_register_search_update_and_privacy_masking(client: TestClient) -> None:
    payload = {
        "state": "Madhya Pradesh",
        "district": "Indore",
        "department": "Water Supply",
        "category": "Pipeline & Supply",
        "description": "DEMO TEST: Low water pressure in Scheme 78 residential block.",
        "language": "English",
        "filed_date": date.today().isoformat(),
        "citizen_name": "Rohan Verma",
        "mobile_number": "9876543210",
        "priority": "High",
        "is_repeat": True,
    }
    create_resp = client.post("/api/complaints", json=payload)
    assert create_resp.status_code == 201
    created = create_resp.json()
    assert created["id"].startswith("NIV-MP-")
    assert created["masked_contact"] == "******3210"
    assert "9876543210" not in str(created)

    # Search by unique ID
    search_resp = client.get("/api/complaints", params={"search": created["id"]})
    assert search_resp.status_code == 200
    assert len(search_resp.json()) == 1
    assert search_resp.json()[0]["district"] == "Indore"

    # Update status and verify officer action log
    patch_resp = client.patch(
        f"/api/complaints/{created['id']}/status",
        json={"status": "Resolved", "action_note": "Pressure valve calibrated (DEMO)."},
    )
    assert patch_resp.status_code == 200
    detail = patch_resp.json()
    assert detail["status"] == "Resolved"
    assert len(detail["officer_actions"]) >= 2


def test_validation_rejects_future_date_and_bad_district(client: TestClient) -> None:
    tomorrow = (date.today() + timedelta(days=1)).isoformat()
    bad_resp = client.post(
        "/api/complaints",
        json={
            "state": "Madhya Pradesh",
            "district": "Invalid District",
            "department": "Water Supply",
            "category": "Pipeline & Supply",
            "description": "Valid length description for testing validation errors.",
            "language": "English",
            "filed_date": tomorrow,
        },
    )
    assert bad_resp.status_code == 422


def test_ai_analyze_english_and_hindi_similarity(client: TestClient) -> None:
    en_resp = client.post(
        "/api/ai/analyze",
        json={
            "district": "Bhopal",
            "description": "Low water supply pressure in Kolar Road pipeline for three weeks.",
        },
    )
    assert en_resp.status_code == 200
    en_data = en_resp.json()
    assert en_data["detected_language"] == "English"
    assert en_data["suggested_department"] == "Water Supply"
    assert en_data["department_confidence"] >= 0.55
    assert en_data["needs_human_review"] is False
    assert len(en_data["keywords"]) >= 2
    assert len(en_data["similar_complaints"]) >= 1
    assert 0.0 <= en_data["similar_complaints"][0]["similarity_score"] <= 1.0
    assert en_data["model_info"]["is_demo_prototype"] is True

    hi_resp = client.post(
        "/api/ai/analyze",
        json={
            "district": "Indore",
            "description": "मुख्य जंक्शन पर सीवर चैंबर बार-बार ओवरफ्लो होकर गंदगी फैला रहा है।",
        },
    )
    assert hi_resp.status_code == 200
    hi_data = hi_resp.json()
    assert hi_data["detected_language"] == "Hindi"
    assert hi_data["suggested_department"] == "Sanitation & Waste"
    assert len(hi_data["explainability"]) >= 2


def test_ai_analyze_flags_low_confidence_for_human_review(client: TestClient) -> None:
    ambiguous_resp = client.post(
        "/api/ai/analyze",
        json={
            "description": "General request regarding local schedule update yesterday.",
        },
    )
    assert ambiguous_resp.status_code == 200
    data = ambiguous_resp.json()
    assert data["needs_human_review"] is True
    assert len(data["review_reason"]) > 0

    existing_resp = client.get("/api/complaints/NIV-MP-2601/ai-analysis")
    assert existing_resp.status_code == 200
    assert existing_resp.json()["suggested_department"] == "Water Supply"


def test_root_cause_analytics_and_officer_review(client: TestClient) -> None:
    rc_resp = client.get("/api/root-causes", params={"district": "Bhopal"})
    assert rc_resp.status_code == 200
    rc_data = rc_resp.json()
    assert rc_data["is_demo_data"] is True
    assert "human officers must verify" in rc_data["ethical_notice"].lower()
    assert len(rc_data["clusters"]) >= 1

    first_cluster = rc_data["clusters"][0]
    assert first_cluster["verification_required"] is True
    assert len(first_cluster["supporting_evidence"]) >= 1
    assert first_cluster["priority"] in ("Critical", "High", "Medium", "Low")
    assert len(first_cluster["priority_explanation"]) > 10

    # Officer reviews and accepts the recommendation
    review_resp = client.patch(
        f"/api/preventive-actions/{first_cluster['action_id']}/review",
        json={
            "status": "Accepted",
            "officer_name": "Nodal Officer Bhopal (Demo)",
            "review_note": "Approved for telemetry pressure audit.",
            "district": first_cluster["district"],
            "department": first_cluster["department"],
            "category": first_cluster["category"],
        },
    )
    assert review_resp.status_code == 200
    assert review_resp.json()["status"] == "Accepted"

    updated_rc = client.get("/api/root-causes", params={"district": "Bhopal"}).json()
    assert updated_rc["action_status_counts"]["Accepted"] >= 1
    assert updated_rc["intervention_trend"][-1]["after_count"] <= updated_rc["intervention_trend"][0]["before_count"]


def test_security_validation_cors_and_rate_limiting(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    # Untrusted CORS origin must not receive access-control-allow-origin
    untrusted = client.options(
        "/api/health",
        headers={
            "Origin": "https://untrusted-origin.example.com",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert untrusted.headers.get("access-control-allow-origin") is None

    # SQL LIKE wildcard search escaping should not return every row for literal '%'
    wildcard_search = client.get("/api/complaints", params={"search": "%"})
    assert wildcard_search.status_code == 200
    assert len(wildcard_search.json()) == 0

    # Category mismatch and invalid complaint ID format must return 422
    bad_category = client.post(
        "/api/complaints",
        json={
            "state": "Madhya Pradesh",
            "district": "Indore",
            "department": "Water Supply",
            "category": "Transformer Fault",
            "description": "Valid description length for category mismatch validation test.",
            "language": "English",
            "filed_date": date.today().isoformat(),
        },
    )
    assert bad_category.status_code == 422
    assert client.get("/api/complaints/invalid$id!").status_code == 422

    # Rate limit enforcement on AI endpoint
    monkeypatch.setattr(security.rate_limiter, "max_requests", 2)
    security.rate_limiter.reset()
    payload = {"description": "Low water supply pressure in Kolar Road pipeline."}
    assert client.post("/api/ai/analyze", json=payload).status_code == 200
    assert client.post("/api/ai/analyze", json=payload).status_code == 200
    blocked = client.post("/api/ai/analyze", json=payload)
    assert blocked.status_code == 429
    assert blocked.headers.get("retry-after") is not None



