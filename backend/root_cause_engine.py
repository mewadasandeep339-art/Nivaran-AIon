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


def _extract_supporting_evidence(items: list[dict[str, object]]) -> list[dict[str, object]]:
    """Return top recurring complaint evidence references sorted by repeat count."""
    ranked = sorted(items, key=lambda x: int(x.get("repeat_count", 1)), reverse=True)[:4]  # type: ignore[arg-type]
    return [
        {
            "id": c["id"], "title": c["title"], "district": c["district"],
            "status": c["status"], "filed_date": c["filed_date"],
            "repeat_count": int(c.get("repeat_count", 1)),  # type: ignore[arg-type]
        }
        for c in ranked
    ]


def _build_complaint_clusters(
    scoped: list[dict[str, object]],
    saved_map: dict[str, dict[str, str]],
) -> list[dict[str, object]]:
    """Group scoped complaints into recurring (district, department, category) clusters."""
    cluster_buckets: dict[tuple[str, str, str], list[dict[str, object]]] = defaultdict(list)
    for item in scoped:
        cluster_buckets[(str(item["district"]), str(item["department"]), str(item["category"]))].append(item)

    clusters: list[dict[str, object]] = []
    for (dist_name, dept_name, cat_name), items in cluster_buckets.items():
        repeat_items = [c for c in items if c.get("is_repeat")]
        if not repeat_items and len(items) < 2 and len(scoped) > 4:
            continue

        cumulative_reports = sum(int(c.get("repeat_count", 1)) for c in items)  # type: ignore[arg-type]
        unresolved = [c for c in items if c.get("status") != "Resolved"]
        action_id = f"PA::{dist_name}::{dept_name}::{cat_name}".replace(" ", "_")
        kb = NEUTRAL_HYPOTHESIS_LIBRARY.get(dept_name, NEUTRAL_HYPOTHESIS_LIBRARY["Public Works"])
        priority, priority_explanation = _compute_priority(cumulative_reports, len(unresolved), len(repeat_items))
        saved = saved_map.get(action_id, {})

        clusters.append(
            {
                "action_id": action_id, "district": dist_name, "department": dept_name, "category": cat_name,
                "cluster_title": f"{cat_name} Cluster — {dist_name}",
                "complaint_count": len(items), "repeat_threads": len(repeat_items),
                "cumulative_reports": cumulative_reports, "unresolved_count": len(unresolved),
                "hypothesis": kb["hypothesis"], "verification_required": True,
                "disclaimer": "Possible hypothesis only — human officer verification required.",
                "supporting_evidence": _extract_supporting_evidence(items), "recommended_action": kb["action"],
                "priority": priority, "priority_explanation": priority_explanation,
                "action_status": saved.get("status", "Pending Review"),
                "officer_name": saved.get("officer_name", ""),
                "review_note": saved.get("review_note", ""), "reviewed_at": saved.get("reviewed_at", ""),
            }
        )

    clusters.sort(key=lambda cl: (int(cl["cumulative_reports"]), int(cl["unresolved_count"]), int(cl["complaint_count"])), reverse=True)  # type: ignore[arg-type]
    return clusters[:12]


def _compute_affected_departments(scoped: list[dict[str, object]]) -> list[dict[str, str | int]]:
    """Aggregate department volume, repeat count, and top affected category."""
    totals: dict[str, int] = defaultdict(int)
    repeats: dict[str, int] = defaultdict(int)
    unresolved: dict[str, int] = defaultdict(int)
    services: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))

    for c in scoped:
        dept = str(c["department"])
        totals[dept] += 1
        if c.get("is_repeat"):
            repeats[dept] += 1
        if c.get("status") != "Resolved":
            unresolved[dept] += 1
        services[dept][str(c["category"])] += 1

    affected = [
        {
            "department": dept,
            "total": count,
            "repeat": repeats[dept],
            "unresolved": unresolved[dept],
            "top_service": max(services[dept].items(), key=lambda kv: kv[1])[0] if services[dept] else "—",
        }
        for dept, count in totals.items()
    ]
    affected.sort(key=lambda d: (int(d["repeat"]), int(d["total"])), reverse=True)
    return affected


def _compute_trend_and_intervention(
    scoped: list[dict[str, object]],
    top_clusters: list[dict[str, object]],
) -> tuple[list[dict[str, str | int]], list[dict[str, str | int]]]:
    """Compute cycle trend buckets and simulated before/after intervention trend."""
    buckets = [
        ("Nov 12–17", "2026-11-12", "2026-11-17"),
        ("Nov 18–22", "2026-11-18", "2026-11-22"),
        ("Nov 23–26", "2026-11-23", "2026-11-26"),
        ("Nov 27+", "2026-11-27", "9999-12-31"),
    ]
    trend_series: list[dict[str, str | int]] = [
        {
            "label": label,
            "total": len(win := [c for c in scoped if start_d <= str(c.get("filed_date", "")) <= end_d]),
            "repeat": sum(1 for c in win if c.get("is_repeat")),
            "resolved": sum(1 for c in win if c.get("status") == "Resolved"),
        }
        for label, start_d, end_d in buckets
    ]

    baseline = sum(int(cl["cumulative_reports"]) for cl in top_clusters) or 10  # type: ignore[arg-type]
    accepted = sum(1 for cl in top_clusters if cl["action_status"] in ("Accepted", "In Implementation", "Completed"))
    completed = sum(1 for cl in top_clusters if cl["action_status"] == "Completed")
    reduction = min(0.45, accepted * 0.06 + completed * 0.08)

    intervention_trend: list[dict[str, str | int]] = [
        {"stage": "Pre-Intervention Cycle", "before_count": baseline, "after_count": baseline},
        {"stage": "Early Action (+15d Demo)", "before_count": baseline, "after_count": max(1, round(baseline * (1 - reduction * 0.55)))},
        {"stage": "Post-Intervention (+30d Demo)", "before_count": baseline, "after_count": max(1, round(baseline * (1 - reduction)))},
    ]
    return trend_series, intervention_trend


def analyze_root_causes(
    complaints: list[dict[str, object]],
    saved_actions: dict[str, dict[str, str]] | None = None,
    district: str | None = None,
) -> dict[str, object]:
    """Run district-wise or state-wide root cause & intervention analytics."""
    scope_district = None if not district or district == "all" else district.strip()
    scoped = [c for c in complaints if c.get("district") == scope_district] if scope_district else list(complaints)

    top_clusters = _build_complaint_clusters(scoped, saved_actions or {})
    affected_departments = _compute_affected_departments(scoped)
    trend_series, intervention_trend = _compute_trend_and_intervention(scoped, top_clusters)

    status_counts = {
        st: sum(1 for cl in top_clusters if cl["action_status"] == st)
        for st in ("Pending Review", "Accepted", "In Implementation", "Completed", "Rejected")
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
