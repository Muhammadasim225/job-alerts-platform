"""Tests for POST /v1/internal/nadra/sync endpoint (auth, ingest, 10-min rate limit)."""

from types import SimpleNamespace

from dataclasses import replace

from fastapi.testclient import TestClient

from app import auth, deps
from app.config import settings
from app.deps import get_db
from app.main import app


class _FakeRedis:
    def __init__(self):
        self.keys: dict[str, str] = {}

    def set(self, key, val, ex=None, nx=False):
        if nx and key in self.keys:
            return False
        self.keys[key] = val
        return True


class _FakeDb:
    def commit(self):
        pass

    def rollback(self):
        pass

    def close(self):
        pass


def test_internal_nadra_sync_auth_and_rate_limit(monkeypatch):
    fake_redis = _FakeRedis()
    monkeypatch.setattr(deps, "settings", replace(settings, internal_api_key="test-internal-key"))
    app.dependency_overrides[auth.get_redis] = lambda: fake_redis
    app.dependency_overrides[get_db] = lambda: _FakeDb()

    import app.routers.internal_nadra as router_mod

    monkeypatch.setattr(
        router_mod,
        "ingest_nadra_sync",
        lambda _db, env: {
            "run_id": env.run_id,
            "operator_id": env.operator_id,
            "accepted": 1,
            "created": 1,
            "updated": 0,
            "needs_recheck_flagged": 0,
            "rejected": [],
        },
    )

    try:
        client = TestClient(app)
        payload = {
            "schema_version": 1,
            "run_id": "run-1",
            "operator_id": "muhammad",
            "started_at": "2026-12-06T19:30:00+05:00",
            "finished_at": "2026-12-06T19:31:00+05:00",
            "listings": [],
            "listings_closed": [],
        }

        # Missing key -> 401
        r_unauth = client.post("/v1/internal/nadra/sync", json=payload)
        assert r_unauth.status_code == 401

        # Valid key -> 200
        r_ok = client.post("/v1/internal/nadra/sync", json=payload, headers={"X-API-Key": "test-internal-key"})
        assert r_ok.status_code == 200
        assert r_ok.json()["accepted"] == 1

        # Second sync within 10 minutes by same operator -> 429
        r_rl = client.post("/v1/internal/nadra/sync", json=payload, headers={"X-API-Key": "test-internal-key"})
        assert r_rl.status_code == 429
    finally:
        app.dependency_overrides.clear()
