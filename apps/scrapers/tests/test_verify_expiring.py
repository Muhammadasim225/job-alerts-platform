"""Tests for verify_and_close_expiring_listings() needs_recheck and never-close-on-failure."""

from contextlib import contextmanager
from datetime import date, timedelta
from types import SimpleNamespace

import tasks


def test_verify_expiring_marks_failed_source_needs_recheck_and_never_closes(monkeypatch):
    today = date(2026, 12, 5)
    yesterday = today - timedelta(days=1)

    punjab_row = SimpleNamespace(
        id=1,
        source="punjab_police",
        status="open",
        last_date=yesterday,
        needs_recheck=False,
        verification_status="verified",
        last_verified_at=None,
    )
    fpsc_row = SimpleNamespace(
        id=2,
        source="fpsc",
        status="open",
        last_date=yesterday,
        needs_recheck=False,
        verification_status="verified",
        last_verified_at=None,
    )

    class _FakeSession:
        def __init__(self):
            self.calls = 0

        def scalars(self, stmt):
            self.calls += 1
            sql = str(stmt)

            class _Res:
                def __init__(self, items):
                    self._items = items

                def all(self):
                    return self._items

            if "SELECT listings.source" in sql:
                return _Res(["punjab_police", "fpsc"])
            if "listings.source IN" in sql:
                return _Res([punjab_row])
            return _Res([fpsc_row])

    fake_session = _FakeSession()

    @contextmanager
    def _fake_scope(_db_url):
        yield fake_session

    monkeypatch.setattr(tasks.config, "DATABASE_URL", "postgresql://test/test")
    monkeypatch.setattr("shared.db.session_scope", _fake_scope)
    monkeypatch.setattr(
        "shared.matching.PKT",
        tasks.timezone(timedelta(hours=5)) if hasattr(tasks, "timezone") else __import__("datetime").timezone(timedelta(hours=5)),
    )
    monkeypatch.setattr(tasks, "_kick_outbox", lambda: None)

    def _fail_pp(**_kw):
        raise TimeoutError("Portal timed out")

    def _ok_fpsc(**_kw):
        return {"records_stored": 0}

    import fpsc.pipeline as fpsc_pipe
    import punjab_police.pipeline as pp_pipe

    monkeypatch.setattr(pp_pipe, "run_punjab_police_pipeline", _fail_pp)
    monkeypatch.setattr(fpsc_pipe, "run_fpsc_pipeline", _ok_fpsc)

    summary = tasks.verify_and_close_expiring_listings()

    assert summary["failed_sources"] == ["punjab_police"]
    assert summary["needs_recheck_count"] == 1
    assert summary["closed_count"] == 1

    # Failed source must NEVER be closed; must be flagged needs_recheck
    assert punjab_row.status == "open"
    assert punjab_row.needs_recheck is True
    assert punjab_row.verification_status == "needs_recheck"

    # Succeeded source past deadline IS closed and verified
    assert fpsc_row.status == "closed"
    assert fpsc_row.needs_recheck is False
    assert fpsc_row.verification_status == "verified"
    assert fpsc_row.last_verified_at is not None
