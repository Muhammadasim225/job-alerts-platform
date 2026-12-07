from datetime import date, datetime, timedelta

from tests.conftest import load_record

from shared.events import PUBLIC_CACHE_VERSION_KEY
from shared.matching import PKT
from shared.models import DeadlineChange, Listing
from shared.repository import upsert_listing


def test_by_slug_and_old_slug_redirect_support(client, db):
    listing = client.get("/v1/sources/nts/listings/portal-101334").json()
    slug = listing["slug"]
    assert slug and slug.endswith(f"-{listing['id']}")
    assert listing["org"] is not None
    assert listing["org"]["slug"]

    # Current slug
    r = client.get(f"/v1/listings/by-slug/{slug}")
    assert r.status_code == 200
    assert r.json()["id"] == listing["id"]

    # Old slug for the same id still resolves
    r_old = client.get(f"/v1/listings/by-slug/some-older-title-{listing['id']}")
    assert r_old.status_code == 200
    assert r_old.json()["slug"] == slug

    assert client.get("/v1/listings/by-slug/nonexistent-9999999").status_code == 404


def test_indexable_filter_and_deadline_changes(client, db):
    soon = (date.today() + timedelta(days=5)).isoformat()
    res = upsert_listing(
        db, load_record("record_job_wcla", listing_id="needs-rev-1", status="open", last_date=soon, needs_review=True)
    )
    db.add(DeadlineChange(listing_id=res.listing.id, old_date=date.today(), new_date=date.today() + timedelta(days=5)))
    db.flush()

    assert client.get("/v1/listings", params={"indexable": "true"}).json()["total"] == 2
    rev = client.get("/v1/listings", params={"indexable": "false"}).json()
    assert rev["total"] == 1 and rev["items"][0]["indexable"] is False

    detail = client.get(f"/v1/listings/{res.listing.id}").json()
    assert len(detail["deadline_changes"]) == 1


def test_stats_checked_today_and_cache_version_invalidation(client, db, fake_redis):
    # Mark one listing as scraped today in PKT
    row = db.query(Listing).filter(Listing.external_id == "portal-101334").one()
    row.scraped_at = datetime.now(PKT)
    db.flush()

    s1 = client.get("/v1/stats").json()
    assert s1["checked_today"] == 1

    # Second call comes from Redis cache even if DB changes
    row2 = db.query(Listing).filter(Listing.external_id == "portal-101364").one()
    row2.scraped_at = datetime.now(PKT)
    db.flush()
    s2 = client.get("/v1/stats").json()
    assert s2["checked_today"] == 1

    # Bumping PUBLIC_CACHE_VERSION_KEY invalidates the cache
    fake_redis.incr(PUBLIC_CACHE_VERSION_KEY)
    s3 = client.get("/v1/stats").json()
    assert s3["checked_today"] == 2


def test_hubs_list_and_detail_with_nearby_and_last_closed(client):
    hubs_list = client.get("/v1/hubs").json()
    by_slug = {h["slug"]: h for h in hubs_list}
    assert "lahore" in by_slug and "punjab" in by_slug
    assert by_slug["lahore"]["open_count"] >= 1
    assert by_slug["lahore"]["indexable"] is False  # < 3 live listings

    r = client.get("/v1/hubs/city/lahore")
    assert r.status_code == 200
    body = r.json()
    assert body["hub"]["slug"] == "lahore"
    assert {n["slug"] for n in body["nearby"]} >= {"gujranwala", "faisalabad"}
    assert body["last_closed"] is not None
    assert body["last_closed"]["external_id"] == "old-closed"
    assert body["listings"]["total"] >= 1

    assert client.get("/v1/hubs/city/unknown-city-xyz").status_code == 404


def test_org_detail(client):
    listing = client.get("/v1/sources/nts/listings/portal-101334").json()
    org_slug = listing["org"]["slug"]

    r = client.get(f"/v1/orgs/{org_slug}")
    assert r.status_code == 200
    body = r.json()
    assert body["org"]["slug"] == org_slug
    assert body["open_count"] == 1
    assert body["closed_count"] == 1
    assert body["indexable"] is False
    assert body["listings"]["total"] == 1

    assert client.get("/v1/orgs/nonexistent-org-xyz").status_code == 404


def test_match_count_and_sitemap(client, db):
    r = client.get("/v1/match-count", params={"kind": "job", "province": "Punjab", "field": "it"})
    assert r.status_code == 200 and r.json()["count"] == 1
    assert client.get("/v1/match-count", params={"bps_min": 20, "bps_max": 5}).status_code == 422

    sm_listings = client.get("/v1/sitemap/listings").json()["items"]
    assert len(sm_listings) >= 2
    assert all("-" in item["slug"] for item in sm_listings)

    # Hubs below threshold (3) are excluded from sitemap
    assert client.get("/v1/sitemap/hubs").json()["items"] == []

    # Add 2 more Lahore Punjab jobs to cross the threshold of 3
    soon = (date.today() + timedelta(days=4)).isoformat()
    for i in (2, 3):
        upsert_listing(db, load_record("record_job_wcla", listing_id=f"extra-{i}", status="open", last_date=soon))
    db.flush()
    hub_slugs = {h["slug"] for h in client.get("/v1/sitemap/hubs").json()["items"]}
    assert "lahore" in hub_slugs and "punjab" in hub_slugs


def test_create_report(client):
    listing = client.get("/v1/sources/nts/listings/portal-101334").json()
    r = client.post(
        "/v1/reports",
        json={"listing_id": listing["id"], "reason": "wrong_deadline", "details": "Ad says 15 Oct", "email": "A@B.COM"},
    )
    assert r.status_code == 201
    assert r.json()["status"] == "open" and r.json()["id"] > 0

    assert client.post("/v1/reports", json={"listing_id": 99999999, "reason": "wrong_deadline"}).status_code == 404
