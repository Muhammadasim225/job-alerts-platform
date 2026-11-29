"""API settings from the environment (repo-root .env via docker compose or local host)."""

import os
import re
from dataclasses import dataclass, field
from pathlib import Path


def _load_host_env() -> None:
    """When running uvicorn directly on the host (outside Docker), load repo-root .env
    and map Docker service hostnames (postgres, redis) to loopback host ports."""
    if os.getenv("DATABASE_URL"):
        return
    env_file = Path(__file__).resolve().parents[3] / ".env"
    if not env_file.exists():
        return
    parsed: dict[str, str] = {}
    for line in env_file.read_text(encoding="utf8").splitlines():
        s = line.strip()
        if s and not s.startswith("#") and "=" in s:
            k, v = s.split("=", 1)
            parsed[k.strip()] = v.strip()
    pg_port = parsed.get("POSTGRES_HOST_PORT", "5432")
    redis_port = parsed.get("REDIS_HOST_PORT", "6379")
    if "DATABASE_URL" in parsed:
        parsed["DATABASE_URL"] = re.sub(r"@postgres(:\d+)?/", f"@127.0.0.1:{pg_port}/", parsed["DATABASE_URL"])
    if "REDIS_URL" in parsed:
        parsed["REDIS_URL"] = re.sub(r"://redis(:\d+)?/", f"://127.0.0.1:{redis_port}/", parsed["REDIS_URL"])
    for k, v in parsed.items():
        os.environ.setdefault(k, v)


_load_host_env()


def _csv(value: str | None) -> list[str]:
    return [v.strip() for v in (value or "").split(",") if v.strip()]


@dataclass(frozen=True)
class Settings:
    database_url: str = field(default_factory=lambda: os.getenv("DATABASE_URL", ""))
    redis_url: str = field(default_factory=lambda: os.getenv("REDIS_URL", "redis://localhost:6379/0"))
    # Internal endpoints (users, alerts, admin) need this in the X-API-Key header.
    # Empty = internal endpoints are disabled (never open by accident).
    internal_api_key: str = field(default_factory=lambda: os.getenv("INTERNAL_API_KEY", ""))
    cors_origins: list[str] = field(default_factory=lambda: _csv(os.getenv("CORS_ORIGINS", "http://localhost:3000")))
    # Public /v1 requests per client IP per minute (0 disables)
    rate_limit_per_minute: int = field(default_factory=lambda: int(os.getenv("RATE_LIMIT_PER_MINUTE", "120")))
    # Signs login codes and email links. Empty = sign-in is disabled.
    app_secret: str = field(default_factory=lambda: os.getenv("APP_SECRET", ""))
    session_days: int = field(default_factory=lambda: int(os.getenv("SESSION_DAYS", "60")))
    # Web Push application server key (public half), handed to browsers
    vapid_public_key: str = field(default_factory=lambda: os.getenv("VAPID_PUBLIC_KEY", ""))
    default_page_size: int = 20
    max_page_size: int = 100


settings = Settings()
