"""Notifier tests run against a throwaway `<db>_notifytest` database (real migrations).
The service commits for real, so every table is emptied after each test. Skipped if
Postgres is unreachable."""

import os
from pathlib import Path

os.environ.pop("SENTRY_DSN", None)
os.environ["APP_SECRET"] = "test-app-secret"

import pytest
from sqlalchemy import create_engine, text

import config
from shared.db import session_scope, test_database_url

ROOT = Path(__file__).resolve().parents[3]


@pytest.fixture(scope="session")
def db_url():
    url = test_database_url(ROOT, "_notifytest")
    if not url:
        pytest.skip("no DATABASE_URL")
    admin_url, name = url.rsplit("/", 1)
    try:
        admin = create_engine(f"{admin_url}/postgres", isolation_level="AUTOCOMMIT")
        with admin.connect() as c:
            c.execute(text(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)'))
            c.execute(text(f'CREATE DATABASE "{name}"'))
        admin.dispose()
    except Exception as exc:
        pytest.skip(f"Postgres not reachable: {exc}")
    from shared.migrate import upgrade

    upgrade(url)
    return url


@pytest.fixture
def db(db_url, monkeypatch):
    """Point the service at the test database; empty it afterwards."""
    monkeypatch.setattr(config, "DATABASE_URL", db_url)
    yield lambda: session_scope(db_url)
    engine = create_engine(db_url)
    with engine.begin() as c:
        c.execute(text("TRUNCATE users, listings, alerts, deliveries, push_subscriptions, auth_sessions CASCADE"))
    engine.dispose()
