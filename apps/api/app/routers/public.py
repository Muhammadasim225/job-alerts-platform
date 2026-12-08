"""Public, read-only endpoints (website, SEO pages, partners)."""

import hashlib
from datetime import date
from typing import Annotated, Literal

import redis
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app import auth, cache, hubs, queries
from app.config import settings
from app.deps import DB
from app.schemas import (
    Filters,
    HubDetail,
    HubSummary,
    ListingDetail,
    ListingSummary,
    MatchCountOut,
    OrgDetail,
    Page,
    ReportIn,
    ReportOut,
    SitemapOut,
    Stats,
    VacancyHit,
)
from shared.events import PUBLIC_CACHE_VERSION_KEY
from shared.models import Listing, ListingReport
from shared.slugs import split_listing_path_slug

router = APIRouter(prefix="/v1", tags=["public"])

# Data changes once a day (the daily scrape); let clients and proxies cache a little.
CACHE = "public, max-age=300"

Kind = Literal["job", "admission", "test", "unknown"]
Limit = Annotated[int, Query(ge=1, le=settings.max_page_size)]
Offset = Annotated[int, Query(ge=0, le=100_000)]
Bps = Annotated[int | None, Query(ge=1, le=22)]


def _filters(
    kind: Annotated[list[Kind] | None, Query(description="job, admission, test (repeat for several)")] = None,
    status: Literal["open", "closed", "any"] = "open",
    source: str | None = None,
    province: Annotated[list[str] | None, Query(description="e.g. Punjab (repeatable)")] = None,
    city: str | None = None,
    field: Annotated[list[str] | None, Query(description="post field, e.g. it, engineering, health")] = None,
    bps_min: Bps = None,
    bps_max: Bps = None,
    program_level: Annotated[list[str] | None, Query(description="admissions: BSN, MPhil, PhD, ...")] = None,
    q: Annotated[str | None, Query(max_length=100, description="text in title, organization or post names")] = None,
    closing_after: date | None = None,
    closing_before: date | None = None,
    include_expired: bool = False,
    indexable: bool | None = None,
    education_level: Annotated[list[str] | None, Query(description="e.g. matric, inter, bachelor")] = None,
    gender: Literal["any", "male", "female"] | None = None,
) -> queries.ListingFilters:
    if bps_min is not None and bps_max is not None and bps_min > bps_max:
        raise HTTPException(422, "bps_min must not be greater than bps_max")
    return queries.ListingFilters(
        kind=kind,
        status=None if status == "any" else status,
        source=source,
        province=province,
        city=city,
        field=field,
        bps_min=bps_min,
        bps_max=bps_max,
        program_level=program_level,
        q=q,
        closing_after=closing_after,
        closing_before=closing_before,
        include_expired=include_expired or status in ("closed", "any"),
        indexable=indexable,
        education_level=education_level,
        gender=gender,
    )


Filt = Annotated[queries.ListingFilters, Depends(_filters)]


@router.get("/version")
def public_cache_version(response: Response, r: redis.Redis | None = Depends(auth.get_redis)):
    """Lightweight public cache version counter for live UI updates (zero DB cost)."""
    response.headers["Cache-Control"] = "no-store"
    v = "0"
    if r is not None:
        try:
            raw = r.get(PUBLIC_CACHE_VERSION_KEY)
            v = raw.decode() if isinstance(raw, bytes) else (raw or "0")
        except Exception:
            pass
    return {"version": str(v)}


@router.get("/listings", response_model=Page[ListingSummary])
def list_listings(
    response: Response,
    f: Filt,
    db: Session = DB,
    sort: Literal["closing_soon", "newest", "closing_last"] = "closing_soon",
    limit: Limit = settings.default_page_size,
    offset: Offset = 0,
    r: redis.Redis | None = Depends(auth.get_redis),
):
    """Listings (jobs, admissions, tests). Default: open and not past the last date, closing soonest first."""
    # Cache common first-page queries without free-text search; arbitrary queries hit DB directly
    can_cache = offset == 0 and not (f.q and f.q.strip()) and limit <= 50
    if can_cache:
        key_raw = f"{sort}:{limit}:{f.kind}:{f.status}:{f.source}:{f.province}:{f.city}:{f.field}:{f.bps_min}:{f.bps_max}:{f.program_level}:{f.education_level}:{f.gender}:{f.include_expired}:{f.indexable}:{f.closing_after}:{f.closing_before}"
        key_hash = hashlib.sha1(key_raw.encode("utf-8")).hexdigest()[:16]
        payload = cache.cached_json(
            r,
            f"listings:{key_hash}",
            lambda: _compute_listings(db, f, sort, limit, offset),
            ttl=60,
        )
    else:
        payload = _compute_listings(db, f, sort, limit, offset)
    response.headers["Cache-Control"] = CACHE
    return payload


def _compute_listings(db: Session, f: queries.ListingFilters, sort: str, limit: int, offset: int) -> dict:
    items, total = queries.search_listings(db, f, sort, limit, offset, date.today())
    return {"items": items, "total": total, "limit": limit, "offset": offset}


def _detail(db: Session, listing: Listing | None) -> dict:
    if listing is None:
        raise HTTPException(404, "Listing not found")
    today = date.today()
    agg = queries._post_aggregates(db, [listing.id])[listing.id]
    data = queries.summarize(listing, agg, today)
    data.update(
        department=listing.department,
        project_code=listing.project_code,
        announce_date=listing.announce_date,
        test_date=listing.test_date,
        advert_facts=listing.advert_facts or {},
        vacancies=listing.vacancies,
        programs=listing.programs,
        attachments=[a for a in listing.attachments if a.role != "other"],
        deadline_changes=listing.deadline_changes,
        verified=listing.verified_at is not None,
        updated_at=listing.updated_at,
    )
    return data


def _load(db: Session, *where):
    return db.scalars(
        select(Listing)
        .where(*where)
        .options(
            selectinload(Listing.org),
            selectinload(Listing.vacancies),
            selectinload(Listing.programs),
            selectinload(Listing.attachments),
            selectinload(Listing.deadline_changes),
        )
    ).one_or_none()


@router.get("/listings/by-slug/{path_slug}", response_model=ListingDetail)
def get_listing_by_slug(path_slug: str, response: Response, db: Session = DB):
    """Lookup by /jobs/{slug}-{id}. Old slugs for the same id still resolve so the
    frontend can 301-redirect to the current canonical slug."""
    parsed = split_listing_path_slug(path_slug)
    if parsed is not None:
        _, listing_id = parsed
        listing = _load(db, Listing.id == listing_id)
    else:
        listing = _load(db, Listing.slug == path_slug)
    response.headers["Cache-Control"] = CACHE
    return _detail(db, listing)


@router.get("/listings/{listing_id}", response_model=ListingDetail)
def get_listing(listing_id: int, response: Response, db: Session = DB):
    """One listing with its posts / programmes, eligibility, test syllabus and advert files."""
    response.headers["Cache-Control"] = CACHE
    return _detail(db, _load(db, Listing.id == listing_id))


@router.get("/sources/{source}/listings/{external_id}", response_model=ListingDetail)
def get_listing_by_source_id(source: str, external_id: str, response: Response, db: Session = DB):
    """Same as above, addressed by the source's own id (e.g. nts / portal-101334)."""
    response.headers["Cache-Control"] = CACHE
    return _detail(db, _load(db, Listing.source == source, Listing.external_id == external_id))


@router.get("/vacancies", response_model=Page[VacancyHit])
def list_vacancies(
    response: Response,
    f: Filt,
    db: Session = DB,
    limit: Limit = settings.default_page_size,
    offset: Offset = 0,
):
    """Individual posts across all listings (e.g. every open BPS 11-16 IT post in Punjab)."""
    rows, total = queries.search_vacancies(db, f, limit, offset, date.today())
    items = [{**VacancyHit.model_validate({**_vacancy_dict(v), "listing": l}).model_dump()} for v, l in rows]
    response.headers["Cache-Control"] = CACHE
    return {"items": items, "total": total, "limit": limit, "offset": offset}


def _vacancy_dict(v) -> dict:
    return {c.key: getattr(v, c.key) for c in v.__mapper__.column_attrs}


@router.get("/stats", response_model=Stats)
def get_stats(response: Response, db: Session = DB, r: redis.Redis = Depends(auth.get_redis)):
    """Headline numbers: open listings by kind, open posts and seats, closing this week."""
    response.headers["Cache-Control"] = CACHE
    today = date.today()
    return cache.cached_json(r, f"stats:{today.isoformat()}", lambda: queries.stats(db, today))


@router.get("/filters", response_model=Filters)
def get_filters(response: Response, db: Session = DB):
    """Values available for filtering open listings, with counts (for filter menus)."""
    response.headers["Cache-Control"] = CACHE
    return queries.facets(db, date.today())


@router.get("/hubs", response_model=list[HubSummary])
def list_hubs(response: Response, db: Session = DB, r: redis.Redis = Depends(auth.get_redis)):
    """All location and field hubs with open counts and indexable flags."""
    response.headers["Cache-Control"] = CACHE
    today = date.today()
    return cache.cached_json(r, f"hubs:{today.isoformat()}", lambda: hubs.list_hubs(db, today))


@router.get("/hubs/{hub_kind}/{slug}", response_model=HubDetail)
def get_hub(
    hub_kind: Literal["province", "region", "city", "field"],
    slug: str,
    response: Response,
    f: Filt,
    db: Session = DB,
    sort: Literal["closing_soon", "newest", "closing_last"] = "closing_soon",
    limit: Limit = settings.default_page_size,
    offset: Offset = 0,
):
    """One hub with its counts, nearby hubs, last closed listing, and paginated listings."""
    data = hubs.hub_detail(db, hub_kind, slug, f, sort, limit, offset, date.today())
    if data is None:
        raise HTTPException(404, "Hub not found")
    response.headers["Cache-Control"] = CACHE
    return data


@router.get("/orgs/{slug}", response_model=OrgDetail)
def get_org(
    slug: str,
    response: Response,
    f: Filt,
    db: Session = DB,
    sort: Literal["closing_soon", "newest", "closing_last"] = "closing_soon",
    limit: Limit = settings.default_page_size,
    offset: Offset = 0,
):
    """One organization with its open/closed counts and paginated listings."""
    data = hubs.org_detail(db, slug, f, sort, limit, offset, date.today())
    if data is None:
        raise HTTPException(404, "Organization not found")
    response.headers["Cache-Control"] = CACHE
    return data


@router.get("/match-count", response_model=MatchCountOut)
def get_match_count(
    response: Response,
    db: Session = DB,
    r: redis.Redis = Depends(auth.get_redis),
    kind: Annotated[list[Kind] | None, Query()] = None,
    province: Annotated[list[str] | None, Query()] = None,
    field: Annotated[list[str] | None, Query()] = None,
    bps_min: Bps = None,
    bps_max: Bps = None,
    program_level: Annotated[list[str] | None, Query()] = None,
    keyword: Annotated[list[str] | None, Query()] = None,
    age: Annotated[int | None, Query(ge=14, le=80)] = None,
    max_experience_years: Annotated[int | None, Query(ge=0, le=50)] = None,
):
    """Public live-match preview count for the alert setup wizard."""
    if bps_min is not None and bps_max is not None and bps_min > bps_max:
        raise HTTPException(422, "bps_min must not be greater than bps_max")
    today = date.today()
    sig = repr((today.isoformat(), kind, province, field, bps_min, bps_max, program_level, keyword, age, max_experience_years))
    key = f"match_count:{hashlib.sha256(sig.encode()).hexdigest()[:16]}"
    count = cache.cached_json(
        r,
        key,
        lambda: hubs.match_count(
            db,
            kinds=kind,
            provinces=province,
            fields=field,
            bps_min=bps_min,
            bps_max=bps_max,
            program_levels=program_level,
            keywords=keyword,
            age=age,
            max_experience_years=max_experience_years,
            today=today,
        ),
    )
    response.headers["Cache-Control"] = CACHE
    return {"count": count}


@router.get("/sitemap/{sitemap_type}", response_model=SitemapOut)
def get_sitemap(
    sitemap_type: Literal["listings", "hubs", "orgs"],
    response: Response,
    db: Session = DB,
):
    """Indexable slugs for Next.js generateSitemaps."""
    response.headers["Cache-Control"] = CACHE
    return {"items": hubs.sitemap_entries(db, sitemap_type, date.today())}


@router.post("/reports", response_model=ReportOut, status_code=status.HTTP_201_CREATED)
def create_report(body: ReportIn, db: Session = DB):
    """Submit an error report on a listing ("Ghalti batayein")."""
    if db.get(Listing, body.listing_id) is None:
        raise HTTPException(404, "Listing not found")
    report = ListingReport(
        listing_id=body.listing_id,
        reason=body.reason.strip(),
        details=(body.details or "").strip() or None,
        reporter_email=(body.email or "").strip().lower() or None,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return {"id": report.id, "status": report.status}
