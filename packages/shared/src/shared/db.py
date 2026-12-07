"""Database engine and sessions (PostgreSQL via psycopg 3).

DATABASE_URL comes from the environment (repo-root .env), e.g.
    postgresql://postgres:secret@postgres:5432/jobalert    (inside Docker)
    postgresql://postgres:secret@localhost:5432/jobalert   (from the host)
"""

import os
import re
from contextlib import contextmanager
from functools import lru_cache
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker


def normalize_url(url: str) -> str:
    """Use the psycopg 3 driver whatever scheme the URL was written with."""
    for prefix in ("postgresql+psycopg2://", "postgresql://", "postgres://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix) :]
    return url


def test_database_url(root: Path, suffix: str = "_test") -> str | None:
    """Host-reachable URL for throwaway test DBs, honouring POSTGRES_HOST_PORT."""
    if os.getenv("TEST_DATABASE_URL"):
        return normalize_url(os.environ["TEST_DATABASE_URL"])
    env_file = root / ".env"
    env_vars: dict[str, str] = {}
    if env_file.exists():
        for line in env_file.read_text(encoding="utf8").splitlines():
            if line.strip() and not line.lstrip().startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env_vars[k.strip()] = v.strip()
    url = os.getenv("DATABASE_URL") or env_vars.get("DATABASE_URL")
    if not url:
        return None
    port = os.getenv("POSTGRES_HOST_PORT") or env_vars.get("POSTGRES_HOST_PORT")
    host_part = f"@127.0.0.1:{port}/" if port else r"@127.0.0.1\1/"
    url = re.sub(r"@[^:/]+(:\d+)?/", host_part, normalize_url(url))
    return re.sub(r"/(\w+)$", rf"/\1{suffix}", url)


def database_url() -> str:
    url = os.getenv("DATABASE_URL")
    if not url:
        raise RuntimeError("DATABASE_URL is not set")
    return normalize_url(url)


CONNECT_TIMEOUT = int(os.getenv("DB_CONNECT_TIMEOUT", "5"))
POOL_SIZE = int(os.getenv("DB_POOL_SIZE", "5"))
MAX_OVERFLOW = int(os.getenv("DB_MAX_OVERFLOW", "5"))
POOL_TIMEOUT = int(os.getenv("DB_POOL_TIMEOUT", "10"))


@lru_cache(maxsize=4)
def get_engine(url: str | None = None) -> Engine:
    return create_engine(
        normalize_url(url) if url else database_url(),
        pool_size=POOL_SIZE,
        max_overflow=MAX_OVERFLOW,
        pool_timeout=POOL_TIMEOUT,
        pool_pre_ping=True,  # a connection dropped by a Postgres restart is replaced, not used
        pool_recycle=1800,  # long-lived workers never hold a connection for hours
        # Fail fast while Postgres is down (startup, restart) instead of hanging requests
        # and health checks on the OS TCP timeout
        connect_args={"connect_timeout": CONNECT_TIMEOUT},
        future=True,
    )


def session_factory(url: str | None = None) -> sessionmaker[Session]:
    return sessionmaker(bind=get_engine(url), expire_on_commit=False)


@contextmanager
def session_scope(url: str | None = None):
    """A transaction: commits on success, rolls back on error."""
    session = session_factory(url)()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
