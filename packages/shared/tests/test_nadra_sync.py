"""Tests for shared NADRA desktop sync schema, validation, versioning, and needs_recheck."""

from datetime import UTC, date, datetime

from sqlalchemy import select

from shared.models import DeadlineChange, Listing, ListingVersion
from shared.nadra_sync import NadraSyncEnvelope, ingest_nadra_sync, stable_external_id


def _envelope(listings, listings_closed=None, run_id="run-1"):
    now = datetime(2026, 12, 6, 19, 30, tzinfo=UTC)
    return NadraSyncEnvelope(
        schema_version=1,
        run_id=run_id,
        operator_id="muhammad",
        started_at=now,
        finished_at=now,
        listings=listings,
        listings_closed=listings_closed or [],
    )


def test_nadra_sync_per_row_rejection_and_ingest(session):
    sha = "a" * 64
    valid_row = {
        "vacancy_id": "1234",
        "title": "Junior Executive (Data Entry Operator)",
        "department_or_region": "Karachi Region",
        "location": "Karachi",
        "job_type": "Contractual",
        "qualification": "Intermediate",
        "age_limit": "Max 25 years",
        "deadline": "2026-12-20",
        "pid_number": "PID(I)4671/26",
        "detail_url": "https://careers.nadra.gov.pk/JobListing/JobDetail?VacancyId=1234",
        "ad_pdf_url": "https://careers.nadra.gov.pk/Lookup/DownloadPdf?Id=5678",
        "ad_pdf_sha256": sha,
        "scraped_at": "2026-12-06T19:31:05+05:00",
    }
    bad_domain = {**valid_row, "vacancy_id": "999", "detail_url": "https://evil.example.com/JobDetail?VacancyId=999"}
    missing_sha = {**valid_row, "vacancy_id": "998", "ad_pdf_sha256": None}

    res = ingest_nadra_sync(session, _envelope([valid_row, bad_domain, missing_sha]))
    assert res["accepted"] == 1
    assert res["created"] == 1
    assert len(res["rejected"]) == 2

    expected_ext = stable_external_id(valid_row["title"], "Karachi")
    listing = session.scalar(select(Listing).where(Listing.source == "nadra", Listing.external_id == expected_ext))
    assert listing is not None
    assert listing.provinces == ["Sindh"]
    assert listing.cities == ["Karachi"]
    assert listing.advert_facts["pid_number"] == "PID(I)4671/26"

    # Second sync with a rotated ASP.NET vacancy_id + extended deadline updates SAME row
    extended_row = {**valid_row, "vacancy_id": "CfDJ8NgrRotatedToken999", "deadline": "2026-12-27"}
    res2 = ingest_nadra_sync(session, _envelope([extended_row], run_id="run-2"))
    assert res2["updated"] == 1
    assert listing.extension_count == 1
    assert listing.original_last_date == date(2026, 12, 20)
    assert listing.last_date == date(2026, 12, 27)
    assert len(session.scalars(select(DeadlineChange).where(DeadlineChange.listing_id == listing.id)).all()) == 1
    assert len(session.scalars(select(ListingVersion).where(ListingVersion.listing_id == listing.id)).all()) == 2

    # Disappeared vacancy in listings_closed -> flagged needs_recheck, NEVER closed
    res3 = ingest_nadra_sync(session, _envelope([], listings_closed=[expected_ext], run_id="run-3"))
    assert res3["needs_recheck_flagged"] == 1
    assert listing.status == "open"
    assert listing.needs_recheck is True
    assert listing.verification_status == "needs_recheck"
