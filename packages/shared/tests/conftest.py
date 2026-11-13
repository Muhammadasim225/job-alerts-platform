"""Tests run against a throwaway `<db>_test` database on the local Postgres
container, built with the real migrations. Skipped if Postgres is unreachable.

The URL is TEST_DATABASE_URL, or DATABASE_URL from the repo-root .env with the
host switched to 127.0.0.1 (IPv4: "localhost" may try IPv6 first and stall) and the database name suffixed with _test.
"""

from pathlib import Path

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

from shared.db import test_database_url

ROOT = Path(__file__).resolve().parents[3]


@pytest.fixture(scope="session")
def db_url():
    url = test_database_url(ROOT, "_test")
    if not url:
        pytest.skip("no DATABASE_URL / TEST_DATABASE_URL")
    admin_url, name = url.rsplit("/", 1)
    try:
        admin = create_engine(f"{admin_url}/postgres", isolation_level="AUTOCOMMIT")
        with admin.connect() as c:
            c.execute(text(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)'))
            c.execute(text(f'CREATE DATABASE "{name}"'))
        admin.dispose()
    except Exception as exc:  # Postgres not running
        pytest.skip(f"Postgres not reachable: {exc}")

    from shared.migrate import upgrade

    upgrade(url)
    return url


@pytest.fixture
def session(db_url):
    """A session whose changes are rolled back after each test."""
    engine = create_engine(db_url)
    conn = engine.connect()
    trans = conn.begin()
    s = Session(bind=conn, join_transaction_mode="create_savepoint")
    yield s
    s.close()
    trans.rollback()
    conn.close()
    engine.dispose()
