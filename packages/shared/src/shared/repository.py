"""Write normalized scraper records into the database.

A record is the JSON the scraper's normalizer produces (one per listing). Upserts
are keyed on (source, external_id); a listing's posts/programmes/attachments are
replaced as a whole on every update, since the advert is the source of truth.
"""

from dataclasses import dataclass
from datetime import UTC, date, datetime
import hashlib
import json

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from shared.models import Attachment, DeadlineChange, Listing, ListingEvent, ListingVersion, Organization, Program, Vacancy
from shared.orgs import clean_org_name, normalize_alias, org_slug
from shared.slugs import listing_slug
from shared.taxonomy import education_levels, gender_eligibility

# Fields whose change makes an update worth telling users about
SIGNIFICANT_FIELDS = ("status", "last_date", "kind")


# Fields that change on every scrape without the advert changing
_VOLATILE_FIELDS = {
    "raw_html_path",
    "parsed_text_path",
    "scraped_at",
    "normalized_at",
    "last_verified_at",
    "verification_status",
    "needs_recheck",
    "evidence_hash",
    "extension_count",
    "original_last_date",
}


@dataclass
class UpsertResult:
    listing: Listing
    is_new: bool
    changed_fields: list[str]
    events: list[str]  # listing_events written in this transaction


def _date(value) -> date | None:
    if not value:
        return None
    return value if isinstance(value, date) else date.fromisoformat(str(value)[:10])


def _dt(value) -> datetime | None:
    if not value:
        return None
    return value if isinstance(value, datetime) else datetime.fromisoformat(str(value))


def _vacancy(i: int, v: dict) -> Vacancy:
    return Vacancy(
        position=i,
        post_name=v.get("post_name") or v.get("post_name_raw") or "",
        post_name_raw=v.get("post_name_raw"),
        bps=v.get("bps") or [],
        bps_min=v.get("bps_min"),
        bps_max=v.get("bps_max"),
        field=v.get("field"),
        total_posts=v.get("total_posts"),
        total_posts_shared=bool(v.get("total_posts_shared")),
        fee_pkr=v.get("fee_pkr"),
        age_min=v.get("age_min"),
        age_max=v.get("age_max"),
        qualification=v.get("qualification"),
        experience=v.get("experience"),
        experience_years_min=v.get("experience_years_min"),
        mode=v.get("mode"),
        details=v.get("details"),
        test_syllabus=v.get("test_syllabus") or [],
        extracted_from=v.get("extracted_from"),
    )


def _program(i: int, p: dict) -> Program:
    return Program(
        position=i,
        name=p.get("name") or "",
        level=p.get("level"),
        subjects=p.get("subjects") or [],
        duration=p.get("duration"),
        eligibility=p.get("eligibility") or [],
        age_min=p.get("age_min"),
        age_max=p.get("age_max"),
        fee_pkr=p.get("fee_pkr"),
        mode=p.get("mode"),
        details=p.get("details"),
        via_nts=p.get("via_nts", True),
        test_syllabus=p.get("test_syllabus") or [],
        extracted_from=p.get("extracted_from"),
    )


def _attachment(a: dict) -> Attachment:
    return Attachment(
        name=a.get("name"),
        url=a["url"],
        path=a.get("path"),
        role=a.get("role"),
        content_type=a.get("content_type"),
        sha256=a.get("sha256"),
        size=a.get("size"),
    )


def upsert_listing(session: Session, record: dict) -> UpsertResult:
    """Insert or update one normalized record. Does not commit."""
    listing = session.scalar(
        select(Listing).where(Listing.source == record["source"], Listing.external_id == record["listing_id"])
    )
    is_new = listing is None
    if is_new:
        listing = Listing(source=record["source"], external_id=record["listing_id"])
        session.add(listing)

    new_values = {
        "url": record["url"],
        "status": record["status"],
        "kind": record.get("kind") or "unknown",
        "title": record.get("title") or "",
        "organization": record.get("organization"),
        "department": record.get("department"),
        "project_code": record.get("project_code"),
        "last_date": _date(record.get("last_date")),
        "announce_date": _date(record.get("announce_date")),
        "test_date": _date(record.get("test_date")),
        "provinces": record.get("provinces") or [],
        "cities": record.get("cities") or [],
        "advert_facts": record.get("advert_facts") or {},
        "test_syllabus": record.get("test_syllabus") or {},
        "needs_review": bool(record.get("needs_review")),
        "review_reasons": record.get("review_reasons") or [],
        "raw_html_path": record.get("raw_html_path"),
        "parsed_text_path": record.get("parsed_text_path"),
        "scraped_at": _dt(record.get("scraped_at")),
        "normalized_at": _dt(record.get("normalized_at")),
    }
    changed = [] if is_new else [f for f in SIGNIFICANT_FIELDS if getattr(listing, f) != new_values[f]]
    old_status, old_last_date = (None, None) if is_new else (listing.status, listing.last_date)
    old_content = None if is_new else _content_signature(listing)
    old_evidence_hash = None if is_new else listing.evidence_hash
    for key, value in new_values.items():
        setattr(listing, key, value)

    if is_new:
        listing.original_last_date = listing.last_date
        listing.extension_count = 0
    elif listing.original_last_date is None and old_last_date is not None:
        listing.original_last_date = old_last_date

    listing.verification_status = "verified"
    listing.needs_recheck = False
    listing.last_verified_at = datetime.now(UTC)

    if not is_new:
        # Delete the old rows before inserting their replacements, or the unique
        # (listing_id, url) constraint on attachments trips over the same file.
        listing.vacancies.clear()
        listing.programs.clear()
        listing.attachments.clear()
        session.flush()

    listing.vacancies = [_vacancy(i, v) for i, v in enumerate(record.get("vacancies") or [], 1)]
    listing.programs = [_program(i, p) for i, p in enumerate(record.get("programs") or [], 1)]
    seen_urls: set[str] = set()
    attachments = []
    for a in record.get("attachments") or []:
        if a.get("url") and a["url"] not in seen_urls:
            seen_urls.add(a["url"])
            attachments.append(_attachment(a))
    listing.attachments = attachments
    if record.get("apply_url"):
        listing.apply_url = record["apply_url"]
    if record.get("last_date_at"):
        listing.last_date_at = _dt(record["last_date_at"])

    session.flush()
    enrich_listing(session, listing)
    snapshot = _listing_snapshot(listing)
    evidence_hash = record.get("evidence_hash") or _compute_evidence_hash(snapshot)
    listing.evidence_hash = evidence_hash
    events = _record_changes(
        session,
        listing,
        is_new,
        old_status,
        old_last_date,
        old_content,
        old_evidence_hash,
        evidence_hash,
        snapshot,
        changed,
    )
    return UpsertResult(listing=listing, is_new=is_new, changed_fields=changed, events=events)


def _content_signature(listing: Listing) -> tuple:
    """What a reader of the listing page sees; a difference means the page must refresh."""
    cols = tuple(
        (c.key, repr(getattr(listing, c.key)))
        for c in Listing.__table__.columns
        if c.key not in _VOLATILE_FIELDS and c.key not in {"id", "created_at", "updated_at", "first_seen_at"}
    )
    children = (
        tuple((v.post_name, tuple(v.bps or []), v.total_posts, v.age_min, v.age_max, v.qualification) for v in listing.vacancies),
        tuple((p.name, p.level, p.duration) for p in listing.programs),
        tuple(sorted(a.url for a in listing.attachments)),
    )
    return cols + children


def _listing_snapshot(listing: Listing) -> dict:
    """Canonical JSON snapshot of a listing's core facts and attachments for versioning."""
    return {
        "source": listing.source,
        "external_id": listing.external_id,
        "url": listing.url,
        "apply_url": listing.apply_url,
        "status": listing.status,
        "kind": listing.kind,
        "title": listing.title,
        "organization": listing.organization,
        "department": listing.department,
        "last_date": listing.last_date.isoformat() if listing.last_date else None,
        "announce_date": listing.announce_date.isoformat() if listing.announce_date else None,
        "test_date": listing.test_date.isoformat() if listing.test_date else None,
        "provinces": list(listing.provinces or []),
        "cities": list(listing.cities or []),
        "vacancies": [
            {
                "post_name": v.post_name,
                "bps": list(v.bps or []),
                "total_posts": v.total_posts,
                "age_min": v.age_min,
                "age_max": v.age_max,
                "qualification": v.qualification,
            }
            for v in listing.vacancies
        ],
        "programs": [{"name": p.name, "level": p.level, "duration": p.duration} for p in listing.programs],
        "attachments": sorted(a.url for a in listing.attachments),
    }


def _compute_evidence_hash(snapshot: dict) -> str:
    payload = json.dumps(snapshot, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _record_changes(
    session: Session,
    listing: Listing,
    is_new: bool,
    old_status: str | None,
    old_last_date: date | None,
    old_content: tuple | None,
    old_evidence_hash: str | None,
    evidence_hash: str,
    snapshot: dict,
    changed_fields: list[str],
) -> list[str]:
    """Write deadline history, listing version (only on hash change), and outbox events."""
    events: list[tuple[str, dict]] = []
    if is_new:
        events.append(("created", {}))
        session.add(
            ListingVersion(
                listing_id=listing.id,
                version_number=1,
                evidence_hash=evidence_hash,
                changed_fields=["created"],
                snapshot=snapshot,
                source_url=listing.url,
            )
        )
    else:
        if listing.last_date != old_last_date:
            if old_last_date and listing.last_date and listing.last_date > old_last_date:
                change_type = "extended"
                listing.extension_count = (listing.extension_count or 0) + 1
            elif old_last_date and listing.last_date and listing.last_date < old_last_date:
                change_type = "shortened"
            else:
                change_type = "changed"

            latest_dc = session.scalar(
                select(DeadlineChange)
                .where(DeadlineChange.listing_id == listing.id)
                .order_by(DeadlineChange.detected_at.desc(), DeadlineChange.id.desc())
                .limit(1)
            )
            if latest_dc is None or latest_dc.old_date != old_last_date or latest_dc.new_date != listing.last_date:
                session.add(
                    DeadlineChange(
                        listing_id=listing.id,
                        old_date=old_last_date,
                        new_date=listing.last_date,
                        change_type=change_type,
                        evidence_url=listing.url,
                        evidence_hash=evidence_hash,
                    )
                )
            events.append(
                (
                    "deadline_changed",
                    {
                        "old": old_last_date.isoformat() if old_last_date else None,
                        "new": listing.last_date.isoformat() if listing.last_date else None,
                        "change_type": change_type,
                    },
                )
            )
        if listing.status != old_status:
            events.append(("reopened" if listing.status == "open" else "closed", {"old": old_status}))
        if not events and _content_signature(listing) != old_content:
            events.append(("updated", {}))

        if evidence_hash != old_evidence_hash:
            max_ver = session.scalar(
                select(func.coalesce(func.max(ListingVersion.version_number), 0)).where(
                    ListingVersion.listing_id == listing.id
                )
            )
            session.add(
                ListingVersion(
                    listing_id=listing.id,
                    version_number=(max_ver or 0) + 1,
                    evidence_hash=evidence_hash,
                    changed_fields=changed_fields or ["content"],
                    snapshot=snapshot,
                    source_url=listing.url,
                )
            )
    for event_type, payload in events:
        session.add(ListingEvent(listing_id=listing.id, type=event_type, payload=payload))
    session.flush()
    return [t for t, _ in events]


def resolve_organization(session: Session, raw: str | None, *, kind: str, source: str) -> Organization | None:
    """The canonical organization for a source's organization text, created if new.

    Safe under concurrent workers: a new row is inserted with ON CONFLICT DO NOTHING
    and re-read, so two workers storing the same new employer end up on one row."""
    if kind == "test" and source == "nts":  # GAT, NAT, ...: NTS runs the test itself
        return session.scalar(select(Organization).where(Organization.slug == "nts"))
    org = clean_org_name(raw)
    if org is None:
        return None
    keys = sorted({normalize_alias(org.name), *([normalize_alias(org.short_name)] if org.short_name else [])})
    found = session.scalar(
        select(Organization)
        .where(Organization.aliases.overlap(keys))
        .order_by(Organization.curated.desc(), Organization.id)
        .limit(1)
    )
    if found:
        return found

    base = org_slug(org) or "org"
    for n in range(1, 20):
        slug = base if n == 1 else f"{base}-{n}"
        new_id = session.scalar(
            insert(Organization)
            .values(slug=slug, name=org.name, short_name=org.short_name, kind="org", aliases=keys)
            .on_conflict_do_nothing(index_elements=["slug"])
            .returning(Organization.id)
        )
        if new_id is not None:
            return session.get(Organization, new_id)
        taken = session.scalar(select(Organization).where(Organization.slug == slug))
        if taken is not None and set(keys) & set(taken.aliases):  # same employer, stored meanwhile
            return taken
    return None


def enrich_listing(session: Session, listing: Listing) -> None:
    """Derive the website fields from the stored data: organization, slug, and each
    post's education levels and gender. Idempotent; used on every upsert and to
    backfill rows stored before these fields existed. Does not commit."""
    org = resolve_organization(session, listing.organization, kind=listing.kind, source=listing.source)
    listing.organization_id = org.id if org else None
    when = listing.announce_date or listing.last_date or (listing.first_seen_at.date() if listing.first_seen_at else None)
    listing.slug = listing_slug(
        kind=listing.kind,
        org=(org.short_name or org.name) if org else None,
        city=listing.cities[0] if listing.cities else None,
        when=when,
        title=listing.title,
    )
    gender = gender_eligibility((listing.advert_facts or {}).get("gender"))
    for v in listing.vacancies:
        v.education_levels = education_levels(v.qualification)
        v.gender = gender
    session.flush()


def backfill_listings(session: Session) -> int:
    """Enrich every listing that has no slug yet (rows stored before data model v2)."""
    listings = session.scalars(select(Listing).where(Listing.slug.is_(None))).all()
    for listing in listings:
        enrich_listing(session, listing)
    return len(listings)
