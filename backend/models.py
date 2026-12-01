"""
Nivaran AI — Pydantic Data Validation Models
--------------------------------------------
Defines strict request and response schemas for the FastAPI backend.
Includes validation for Madhya Pradesh districts, dates, languages,
and privacy-safe masking of optional mobile numbers.
"""

from __future__ import annotations

import re
from datetime import date
from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator, model_validator

try:
    from .database import MP_DEPARTMENTS, MP_DISTRICTS
    from .security import SAFE_ID_RE, strip_control_chars
except ImportError:
    from database import MP_DEPARTMENTS, MP_DISTRICTS
    from security import SAFE_ID_RE, strip_control_chars

VALID_DISTRICT_NAMES = {str(d["name"]) for d in MP_DISTRICTS}
VALID_DEPARTMENT_NAMES = {str(d["name"]) for d in MP_DEPARTMENTS}
DEPARTMENT_CATEGORY_MAP: dict[str, set[str]] = {
    str(d["name"]): set(d["categories"]) for d in MP_DEPARTMENTS
}
VALID_STATUSES = ("Pending", "In Progress", "Escalated", "Resolved")
VALID_PRIORITIES = ("Low", "Medium", "High")
VALID_LANGUAGES = ("English", "Hindi")


def mask_mobile_number(raw_mobile: str | None) -> str:
    """Mask a 10-digit mobile number to ******XXXX so raw numbers are never stored."""
    if not raw_mobile:
        return ""
    digits = re.sub(r"\D", "", raw_mobile)
    if not digits:
        return ""
    return f"******{digits[-4:]}"


class ComplaintCreate(BaseModel):
    """Payload to register a new fictional demo grievance in Madhya Pradesh."""

    state: str = Field(default="Madhya Pradesh")
    district: str = Field(..., min_length=2, max_length=80)
    department: str = Field(..., min_length=2, max_length=80)
    category: str = Field(..., min_length=2, max_length=100)
    description: str = Field(..., min_length=12, max_length=500)
    language: Literal["English", "Hindi"] = "English"
    filed_date: str = Field(..., description="ISO date YYYY-MM-DD")
    citizen_name: Optional[str] = Field(default=None, max_length=60)
    mobile_number: Optional[str] = Field(default=None, max_length=20)
    priority: Literal["Low", "Medium", "High"] = "Medium"
    is_repeat: bool = False

    @field_validator("state")
    @classmethod
    def validate_state(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned != "Madhya Pradesh":
            raise ValueError("Only 'Madhya Pradesh' is supported in this prototype.")
        return cleaned

    @field_validator("district")
    @classmethod
    def validate_district(cls, value: str) -> str:
        cleaned = "Agar Malwa" if value.strip() == "Agar-Malwa" else value.strip()
        if cleaned not in VALID_DISTRICT_NAMES:
            raise ValueError(f"Unknown Madhya Pradesh district: '{value}'.")
        return cleaned

    @field_validator("department")
    @classmethod
    def validate_department(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned not in VALID_DEPARTMENT_NAMES:
            raise ValueError(f"Unknown department: '{value}'.")
        return cleaned

    @field_validator("category", "description")
    @classmethod
    def validate_non_empty_text(cls, value: str) -> str:
        cleaned = strip_control_chars(value)
        if not cleaned:
            raise ValueError("Field cannot be empty or whitespace only.")
        return cleaned

    @model_validator(mode="after")
    def validate_category_for_department(self) -> "ComplaintCreate":
        allowed = DEPARTMENT_CATEGORY_MAP.get(self.department, set())
        if allowed and self.category not in allowed:
            raise ValueError(f"Unknown category '{self.category}' for department '{self.department}'.")
        return self

    @field_validator("filed_date")
    @classmethod
    def validate_filed_date(cls, value: str) -> str:
        try:
            parsed = date.fromisoformat(value.strip())
        except ValueError as exc:
            raise ValueError("filed_date must be a valid YYYY-MM-DD date.") from exc
        if parsed > date.today():
            raise ValueError("filed_date cannot be in the future.")
        return parsed.isoformat()

    @field_validator("citizen_name")
    @classmethod
    def validate_citizen_name(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = strip_control_chars(value)
        if not cleaned:
            return None
        if len(cleaned) < 2:
            raise ValueError("Citizen name must be at least 2 characters if provided.")
        return cleaned

    @field_validator("mobile_number")
    @classmethod
    def validate_mobile_number(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            return None
        digits = re.sub(r"\D", "", cleaned)
        if not re.fullmatch(r"\d{10}", digits):
            raise ValueError("Mobile number must be 10 digits or left blank.")
        return digits


class ComplaintStatusUpdate(BaseModel):
    """Payload to update a complaint's status and log an officer action."""

    status: Literal["Pending", "In Progress", "Escalated", "Resolved"]
    action_note: Optional[str] = Field(default=None, max_length=300)
    officer_role: str = Field(default="District Nodal Officer (Demo)", min_length=2, max_length=100)

    @field_validator("action_note", "officer_role")
    @classmethod
    def clean_status_text(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = strip_control_chars(value)
        return cleaned or None


class OfficerActionCreate(BaseModel):
    """Payload to log a standalone officer action or preventive note."""

    complaint_id: str = Field(..., min_length=3, max_length=40)
    action_type: str = Field(..., min_length=2, max_length=80)
    action_note: str = Field(..., min_length=4, max_length=300)
    officer_role: str = Field(default="District Nodal Officer (Demo)", min_length=2, max_length=100)

    @field_validator("complaint_id")
    @classmethod
    def validate_action_complaint_id(cls, value: str) -> str:
        cleaned = strip_control_chars(value)
        if not SAFE_ID_RE.fullmatch(cleaned):
            raise ValueError("Invalid complaint_id format.")
        return cleaned

    @field_validator("action_type", "action_note", "officer_role")
    @classmethod
    def clean_action_fields(cls, value: str) -> str:
        cleaned = strip_control_chars(value)
        if len(cleaned) < 2:
            raise ValueError("Action fields cannot be empty.")
        return cleaned


class OfficerActionOut(BaseModel):
    id: int
    complaint_id: str
    action_type: str
    previous_status: str
    new_status: str
    action_note: str
    officer_role: str
    created_at: str


class ComplaintOut(BaseModel):
    id: str
    state: str
    district: str
    district_hi: str
    department: str
    category: str
    title: str
    description: str
    language: str
    status: str
    priority: str
    is_repeat: bool
    repeat_count: int
    filed_date: str
    citizen_alias: str
    masked_contact: str
    created_at: str
    updated_at: str


class ComplaintDetailOut(ComplaintOut):
    officer_actions: list[OfficerActionOut] = []


class DistrictStatsOut(BaseModel):
    id: int
    name: str
    name_hi: str
    division: str
    total: int
    resolved: int
    pending: int
    repeat: int
    top_department: str


class DepartmentStatsOut(BaseModel):
    id: int
    name: str
    name_hi: str
    categories: list[str]
    total: int
    resolved: int
    pending: int
    repeat: int


class AIAnalysisRequest(BaseModel):
    """Input payload for bilingual AI complaint analysis."""

    description: str = Field(..., min_length=6, max_length=1000)
    district: Optional[str] = Field(default=None, max_length=80)

    @field_validator("description")
    @classmethod
    def validate_ai_description(cls, value: str) -> str:
        cleaned = strip_control_chars(value)
        if len(cleaned) < 6:
            raise ValueError("Please provide at least 6 characters for AI analysis.")
        return cleaned

    @field_validator("district")
    @classmethod
    def validate_ai_district(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = strip_control_chars(value)
        if not cleaned or cleaned.lower() == "all":
            return None
        normalized = "Agar Malwa" if cleaned == "Agar-Malwa" else cleaned
        if normalized not in VALID_DISTRICT_NAMES:
            raise ValueError(f"Unknown Madhya Pradesh district: '{value}'.")
        return normalized


class SimilarComplaintOut(BaseModel):
    id: str
    title: str
    district: str
    department: str
    category: str
    status: str
    similarity_score: float
    same_district: bool
    overlapping_keywords: list[str]


class DepartmentCandidateOut(BaseModel):
    department: str
    confidence: float
    matched_terms: list[str]
    prototype_similarity: float


class AIModelInfoOut(BaseModel):
    engine: str
    is_demo_prototype: bool
    limitations: str


class AIAnalysisOut(BaseModel):
    detected_language: str
    suggested_department: str
    department_confidence: float
    suggested_category: str
    category_confidence: float
    keywords: list[str]
    summary: str
    similar_complaints: list[SimilarComplaintOut]
    department_candidates: list[DepartmentCandidateOut]
    explainability: list[str]
    needs_human_review: bool
    review_reason: str
    model_info: AIModelInfoOut


class EvidenceItemOut(BaseModel):
    id: str
    title: str
    district: str
    status: str
    filed_date: str
    repeat_count: int


class RootCauseClusterOut(BaseModel):
    action_id: str
    district: str
    department: str
    category: str
    cluster_title: str
    complaint_count: int
    repeat_threads: int
    cumulative_reports: int
    unresolved_count: int
    hypothesis: str
    verification_required: bool
    disclaimer: str
    supporting_evidence: list[EvidenceItemOut]
    recommended_action: str
    priority: str
    priority_explanation: str
    action_status: str
    officer_name: str
    review_note: str
    reviewed_at: str


class PreventiveActionReviewRequest(BaseModel):
    status: Literal["Pending Review", "Accepted", "In Implementation", "Completed", "Rejected"]
    officer_name: str = Field(default="Authorized District Officer (Demo)", min_length=2, max_length=80)
    review_note: str = Field(default="", max_length=300)
    district: str = Field(default="Madhya Pradesh", max_length=80)
    department: str = Field(default="General", max_length=80)
    category: str = Field(default="General", max_length=80)

    @field_validator("officer_name", "review_note", "district", "department", "category")
    @classmethod
    def validate_review_fields(cls, value: str) -> str:
        return strip_control_chars(value)

    @field_validator("officer_name")
    @classmethod
    def validate_officer_name(cls, value: str) -> str:
        cleaned = strip_control_chars(value)
        if len(cleaned) < 2:
            raise ValueError("Authorized officer name must be at least 2 characters.")
        return cleaned


class RootCauseAnalyticsOut(BaseModel):
    scope: str
    is_demo_data: bool
    ethical_notice: str
    clusters: list[RootCauseClusterOut]
    affected_departments: list[dict[str, str | int]]
    trend_series: list[dict[str, str | int]]
    intervention_trend: list[dict[str, str | int]]
    action_status_counts: dict[str, int]
