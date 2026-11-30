"""
Nivaran AI — District-Wise Root Cause & Intervention Analytics Engine
---------------------------------------------------------------------
Analyzes recurring complaints across all 55 Madhya Pradesh districts:
  - Groups similar complaints into service-delivery clusters
  - Identifies recurring public service issues & affected departments/services
  - Computes district-wise complaint trends
  - Generates neutral POSSIBLE root cause hypotheses (never confirmed causes,
    never blaming citizens or government employees)
  - Attaches supporting complaint evidence to every hypothesis
  - Suggests preventive actions with priority levels & explanations
  - Computes Before vs. After intervention demo trends

Note: All analytics operate on fictional DEMO DATA and require verification
      by authorized human officers.
"""

from __future__ import annotations

from collections import defaultdict
from typing import Any

NEUTRAL_HYPOTHESIS_LIBRARY: dict[str, dict[str, str]] = {
    "Water Supply": {
        "hypothesis": (
            "Possible aging valve seals, air-lock pockets, or pressure drop along tail-end distribution "
            "pipelines during peak morning draw."
        ),
        "action": (
            "Conduct zonal pressure audit, inspect high-leakage sluice joints, and install pressure "
            "telemetry at tail-end junctions."
        ),
    },
    "Roads & Transport": {
        "hypothesis": (
            "Possible sub-base moisture accumulation, shoulder drainage blockage, or cold-mix patch "
            "fatigue under heavy freight axle loads."
        ),
        "action": (
            "Clear roadside stormwater outlets and schedule durable hot-mix resurfacing on recurring "
            "high-load junction segments."
        ),
    },
    "Electricity & Grid": {
        "hypothesis": (
            "Possible evening peak load imbalance across 11kV feeder phases or weathered line insulators "
            "causing recurring voltage dips."
        ),
        "action": (
            "Rebalance transformer phase distribution, inspect insulator strings, and schedule thermal "
            "preventive checks before peak load hours."
        ),
    },
    "Sanitation & Waste": {
        "hypothesis": (
            "Possible collection route scheduling overlap, reserve vehicle shortage, or silt buildup in "
            "high-density market sewer chambers."
        ),
        "action": (
            "Deploy standby compactor coverage for peak market beats, enable GPS checkpoint verification, "
            "and schedule periodic jetting desilting."
        ),
    },
    "Healthcare Services": {
        "hypothesis": (
            "Possible static inventory reorder thresholds, seasonal demand spikes, or shift-change "
            "handover lag in emergency dispatch."
        ),
        "action": (
            "Configure automated min-max pharmacy buffer alerts and introduce 15-minute shift overlap "
            "protocols for emergency coordination."
        ),
    },
    "Public Works": {
        "hypothesis": (
            "Possible maintenance tender cycle lag causing minor civil hazards (drain slabs, roofs, "
            "walkways) to remain open across inspections."
        ),
        "action": (
            "Establish rapid-repair zonal rate contracts for minor civic safety assets within a "
            "72-hour turnaround target."
        ),
    },
    "Revenue & Land Records": {
        "hypothesis": (
            "Possible verification queue bottlenecks between portal steps or limited shared survey "
            "equipment scheduling across tehsil circles."
        ),
        "action": (
            "Enable automated 15-day SLA milestone reminders and publish weekly pooled ETS survey "
            "schedules per circle."
        ),
    },
}


def _compute_priority(total_reports: int, unresolved_count: int, repeat_threads: int) -> tuple[str, str]:
    if total_reports >= 15 or (unresolved_count >= 2 and repeat_threads >= 2):
        return (
            "Critical",
            f"Critical Priority: {total_reports} cumulative repeat reports across {unresolved_count} unresolved thread(s); high recurring public disruption risk (DEMO).",
        )
    if total_reports >= 7 or unresolved_count >= 1:
        return (
            "High",
            f"High Priority: {total_reports} repeat reports with {unresolved_count} open case(s) requiring proactive preventive verification (DEMO).",
        )
    if total_reports >= 3:
        return (
            "Medium",
            f"Medium Priority: {total_reports} recurring filings detected; preventive scheduling recommended before escalation (DEMO).",
        )
    return (
        "Low",
        f"Low Priority: {total_reports} isolated/low-volume signal; routine monitoring advised (DEMO).",
    )


def analyze_root_causes(
    complaints: list[dict[str, Any]],
    saved_actions: dict[str, dict[str, Any]] | None = None,
    district: str | None = None,
) -> dict[str, Any]:
    """Run district-wise or state-wide root cause & intervention analytics."""
    saved_map = saved_actions or {}
    scope_district = None if not district or district == "all" else district.strip()
    scoped = (
        [c for c in complaints if c.get("district") == scope_district]
        if scope_district
        else list(complaints)
    )

    # 1. Group similar complaints into clusters by (district, department, category)
    cluster_buckets: dict[tuple[str, str, str], list[dict[str, Any]]] = defaultdict(list)
    for item in scoped:
        key = (item["district"], item["department"], item["category"])
        cluster_buckets[key].append(item)

    clusters: list[dict[str, Any]] = []
    for (dist_name, dept_name, cat_name), items in cluster_buckets.items():
        repeat_items = [c for c in items if c.get("is_repeat")]
        cumulative_reports = sum(int(c.get("repeat_count", 1)) for c in items)
        unresolved = [c for c in items if c.get("status") != "Resolved"]

        # Keep clusters with recurring signal or multiple filings
        if not repeat_items and len(items) < 2 and len(scoped) > 4:
            continue

        action_id = f"PA::{dist_name}::{dept_name}::{cat_name}".replace(" ", "_")
        kb = NEUTRAL_HYPOTHESIS_LIBRARY.get(dept_name, NEUTRAL_HYPOTHESIS_LIBRARY["Public Works"])
        priority, priority_explanation = _compute_priority(
            cumulative_reports, len(unresolved), len(repeat_items)
        )

        saved = saved_map.get(action_id, {})
        action_status = saved.get("status", "Pending Review")

        evidence = [
            {
                "id": c["id"],
                "title": c["title"],
                "district": c["district"],
                "status": c["status"],
                "filed_date": c["filed_date"],
                "repeat_count": int(c.get("repeat_count", 1)),
            }
            for c in sorted(items, key=lambda x: int(x.get("repeat_count", 1)), reverse=True)[:4]
        ]

        clusters.append(
            {
                "action_id": action_id,
                "district": dist_name,
                "department": dept_name,
                "category": cat_name,
                "cluster_title": f"{cat_name} Cluster — {dist_name}",
                "complaint_count": len(items),
                "repeat_threads": len(repeat_items),
                "cumulative_reports": cumulative_reports,
                "unresolved_count": len(unresolved),
                "hypothesis": kb["hypothesis"],
                "verification_required": True,
                "disclaimer": "Possible hypothesis only — human officer verification required.",
                "supporting_evidence": evidence,
                "recommended_action": kb["action"],
                "priority": priority,
                "priority_explanation": priority_explanation,
                "action_status": action_status,
                "officer_name": saved.get("officer_name", ""),
                "review_note": saved.get("review_note", ""),
                "reviewed_at": saved.get("reviewed_at", ""),
            }
        )

    clusters.sort(
        key=lambda cl: (cl["cumulative_reports"], cl["unresolved_count"], cl["complaint_count"]),
        reverse=True,
    )
    top_clusters = clusters[:12]

    # 2. Frequently affected departments & services
    dept_rollup: dict[str, dict[str, Any]] = defaultdict(
        lambda: {"total": 0, "repeat": 0, "unresolved": 0, "services": defaultdict(int)}
    )
    for c in scoped:
        entry = dept_rollup[c["department"]]
        entry["total"] += 1
        if c.get("is_repeat"):
            entry["repeat"] += 1
        if c.get("status") != "Resolved":
            entry["unresolved"] += 1
        entry["services"][c["category"]] += 1

    affected_departments = []
    for dept_name, stats in dept_rollup.items():
        top_service = max(stats["services"].items(), key=lambda kv: kv[1])[0] if stats["services"] else "—"
        affected_departments.append(
            {
                "department": dept_name,
                "total": stats["total"],
                "repeat": stats["repeat"],
                "unresolved": stats["unresolved"],
                "top_service": top_service,
            }
        )
    affected_departments.sort(key=lambda d: (d["repeat"], d["total"]), reverse=True)

    # 3. District-wise complaint trends across cycle date buckets
    buckets = [
        ("Nov 12–17", "2026-11-12", "2026-11-17"),
        ("Nov 18–22", "2026-11-18", "2026-11-22"),
        ("Nov 23–26", "2026-11-23", "2026-11-26"),
        ("Nov 27–30", "2026-11-27", "2026-11-30"),
    ]
    trend_series = []
    for label, start_d, end_d in buckets:
        in_win = [c for c in scoped if start_d <= c.get("filed_date", "") <= end_d]
        trend_series.append(
            {
                "label": label,
                "total": len(in_win),
                "repeat": sum(1 for c in in_win if c.get("is_repeat")),
                "resolved": sum(1 for c in in_win if c.get("status") == "Resolved"),
            }
        )

    # 4. Before vs. After Intervention Demo Trend
    total_repeat_baseline = sum(cl["cumulative_reports"] for cl in top_clusters) or 10
    accepted_or_active = sum(
        1 for cl in top_clusters if cl["action_status"] in ("Accepted", "In Implementation", "Completed")
    )
    completed_count = sum(1 for cl in top_clusters if cl["action_status"] == "Completed")
    # Conservative illustrative reduction strictly labeled as simulated projection
    reduction_factor = min(0.45, accepted_or_active * 0.06 + completed_count * 0.08)

    intervention_trend = [
        {
            "stage": "Pre-Intervention Cycle",
            "before_count": total_repeat_baseline,
            "after_count": total_repeat_baseline,
        },
        {
            "stage": "Early Action (+15d Demo)",
            "before_count": total_repeat_baseline,
            "after_count": max(1, round(total_repeat_baseline * (1 - reduction_factor * 0.55))),
        },
        {
            "stage": "Post-Intervention (+30d Demo)",
            "before_count": total_repeat_baseline,
            "after_count": max(1, round(total_repeat_baseline * (1 - reduction_factor))),
        },
    ]

    status_counts = {
        "Pending Review": sum(1 for cl in top_clusters if cl["action_status"] == "Pending Review"),
        "Accepted": sum(1 for cl in top_clusters if cl["action_status"] == "Accepted"),
        "In Implementation": sum(1 for cl in top_clusters if cl["action_status"] == "In Implementation"),
        "Completed": sum(1 for cl in top_clusters if cl["action_status"] == "Completed"),
        "Rejected": sum(1 for cl in top_clusters if cl["action_status"] == "Rejected"),
    }

    return {
        "scope": scope_district or "All Madhya Pradesh (55 Districts)",
        "is_demo_data": True,
        "ethical_notice": (
            "DEMO DATA: AI suggests possible systemic root cause hypotheses only — not confirmed causes. "
            "Human officers must verify findings; no automatic blame is assigned to citizens or staff."
        ),
        "clusters": top_clusters,
        "affected_departments": affected_departments,
        "trend_series": trend_series,
        "intervention_trend": intervention_trend,
        "action_status_counts": status_counts,
    }
