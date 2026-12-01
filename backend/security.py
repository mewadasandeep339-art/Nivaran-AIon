"""
Nivaran AI — Security Utilities, CORS Parsing, Sanitization & Rate Limiting
-------------------------------------------------------------------------
Provides:
  - Strict CORS origin parsing (disallowing wildcard '*' in production)
  - Thread-safe sliding-window in-memory rate limiter for write/AI endpoints
  - Control-character sanitization & SQL LIKE escaping helpers
"""

from __future__ import annotations

import os
import re
import threading
import time
from collections import defaultdict, deque
from typing import Callable

from fastapi import HTTPException, Request, status

CONTROL_CHAR_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
SAFE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{3,40}$")


def strip_control_chars(value: str) -> str:
    """Remove ASCII control characters and trim surrounding whitespace."""
    return CONTROL_CHAR_RE.sub("", value).strip()


def escape_like_pattern(value: str) -> str:
    """Escape SQL LIKE wildcard characters (%, _, \\) safely."""
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def validate_complaint_id(raw_id: str) -> str:
    """Validate complaint ID path/payload format against safe characters."""
    cleaned = strip_control_chars(raw_id)
    if not SAFE_ID_RE.fullmatch(cleaned):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid complaint ID format.",
        )
    return cleaned


def parse_allowed_origins() -> list[str]:
    """Parse explicit trusted CORS origins from ALLOWED_ORIGINS (never '*')."""
    raw = os.environ.get("ALLOWED_ORIGINS", "").strip()
    configured = [
        origin.strip().rstrip("/")
        for origin in raw.split(",")
        if origin.strip() and origin.strip() != "*" and origin.strip().startswith(("http://", "https://"))
    ]
    if configured:
        return configured

    prod_origins = ["https://nivaran-aion.vercel.app", "https://nivaran-ai.vercel.app"]
    if os.environ.get("VERCEL") or os.environ.get("VERCEL_ENV"):
        return prod_origins
    return [
        "http://127.0.0.1:8000",
        "http://localhost:8000",
        "http://127.0.0.1:8781",
        "http://localhost:8781",
        *prod_origins,
    ]


class SlidingWindowRateLimiter:
    """Thread-safe per-client sliding-window rate limiter for API routes."""

    def __init__(self, max_requests: int = 60, window_seconds: int = 60) -> None:
        self.max_requests = max(1, max_requests)
        self.window_seconds = max(1, window_seconds)
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, client_key: str) -> tuple[bool, int]:
        """Record a request hit and return (allowed, retry_after_seconds)."""
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            bucket = self._hits[client_key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= self.max_requests:
                retry_after = max(1, int(self.window_seconds - (now - bucket[0])) + 1)
                return False, retry_after
            bucket.append(now)
            return True, 0

    def reset(self) -> None:
        """Clear recorded request counters (primarily for automated tests)."""
        with self._lock:
            self._hits.clear()


def _env_int(name: str, default: int) -> int:
    raw = os.environ.get(name, "").strip()
    if raw.isdigit() and int(raw) > 0:
        return int(raw)
    return default


rate_limiter = SlidingWindowRateLimiter(
    max_requests=_env_int("RATE_LIMIT_MAX_REQUESTS", 60),
    window_seconds=_env_int("RATE_LIMIT_WINDOW_SECONDS", 60),
)


def rate_limit_dependency(scope: str) -> Callable[[Request], None]:
    """Build a FastAPI dependency enforcing rate limits per client IP and scope."""

    def _enforce(request: Request) -> None:
        forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
        host = request.client.host if request.client else "unknown"
        client_key = f"{scope}:{forwarded or host}"
        allowed, retry_after = rate_limiter.check(client_key)
        if not allowed:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Please wait before retrying.",
                headers={"Retry-After": str(retry_after)},
            )

    return _enforce
