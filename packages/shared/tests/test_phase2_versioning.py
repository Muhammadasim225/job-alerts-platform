"""Phase 2 tests: deadline_changes, listing_versions, evidence_hash, and extension tracking."""

import copy
import json
from datetime import date
from pathlib import Path

from sqlalchemy import select

from shared.models import DeadlineChange, ListingVersion
from shared.repository import _compute_evidence_hash, upsert_listing

FIXTURES = Path(__file__).parent / "fixtures"


def _record(name: str) -> dict:
    return json.loads((FIXTURES / f"{name}.json").read_text(encoding="utf8"))


def test_evidence_hash_is_deterministic_and_sensitive():
    s1 = {"title": "Test", "last_date": "2026-12-20", "attachments": ["https://a.pk/1.pdf"]}
    s2 = {"last_date": "2026-12-20", "title": "Test", "attachments": ["https://a.pk/1.pdf"]}
    s3 = {"title": "Test", "last_date": "2026-12-25", "attachments": ["https://a.pk/1.pdf"]}
    assert _compute_evidence_hash(s1) == _compute_evidence_hash(s2)
    assert _compute_evidence_hash(s1) != _compute_evidence_hash(s3)


def test_versioning_unchanged_and_extension_history(session):
    rec = _record("record_job_wcla")
    first = upsert_listing(session, rec).listing
    assert first.original_last_date == date(2026, 9, 28)
    assert first.extension_count == 0
    assert first.verification_status == "verified"
    assert first.needs_recheck is False
    assert first.evidence_hash

    versions = session.scalars(
        select(ListingVersion).where(ListingVersion.listing_id == first.id).order_by(ListingVersion.version_number)
    ).all()
    assert len(versions) == 1
    assert versions[0].version_number == 1

    # Re-upserting identical record must not create duplicate version or deadline_change
    same_res = upsert_listing(session, rec)
    assert same_res.events == []
    versions_after_same = session.scalars(
        select(ListingVersion).where(ListingVersion.listing_id == first.id)
    ).all()
    assert len(versions_after_same) == 1
    assert session.scalars(select(DeadlineChange).where(DeadlineChange.listing_id == first.id)).all() == []

    # Extending deadline preserves original_last_date, increments extension_count, records evidence
    ext = copy.deepcopy(rec)
    ext["last_date"] = "2026-10-05"
    ext_res = upsert_listing(session, ext)
    assert "deadline_changed" in ext_res.events
    assert ext_res.listing.original_last_date == date(2026, 9, 28)
    assert ext_res.listing.last_date == date(2026, 10, 5)
    assert ext_res.listing.extension_count == 1

    dcs = session.scalars(
        select(DeadlineChange).where(DeadlineChange.listing_id == first.id)
    ).all()
    assert len(dcs) == 1
    assert dcs[0].old_date == date(2026, 9, 28)
    assert dcs[0].new_date == date(2026, 10, 5)
    assert dcs[0].change_type == "extended"
    assert dcs[0].evidence_url == ext_res.listing.url
    assert dcs[0].evidence_hash == ext_res.listing.evidence_hash

    versions_after_ext = session.scalars(
        select(ListingVersion).where(ListingVersion.listing_id == first.id).order_by(ListingVersion.version_number)
    ).all()
    assert [v.version_number for v in versions_after_ext] == [1, 2]
