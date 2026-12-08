"""Query building for the public endpoints.

Everything goes through SQLAlchemy expressions (bound parameters, no string SQL).
A page of listings costs a fixed number of queries: one count, one page, one
aggregate over that page's posts (no per-row queries).
"""

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta

from sqlalchemy import Select, and_, distinct, exists, func, or_, select
from sqlalchemy.orm import Session, selectinload

from shared.matching import PKT
from shared.models import Listing, Program, Vacancy
from shared.slugs import listing_path_slug

SORTS = {
    "closing_soon": (Listing.last_date.asc().nulls_last(), Listing.id.desc()),
    "newest": (Listing.first_seen_at.desc(), Listing.id.desc()),
    "closing_last": (Listing.last_date.desc().nulls_last(), Listing.id.desc()),
}


@dataclass
class ListingFilters:
    kind: list[str] | None = None
    status: str | None = "open"
    source: str | None = None
    province: list[str] | None = None
    city: str | None = None
    field: list[str] | None = None
    bps_min: int | None = None
    bps_max: int | None = None
    program_level: list[str] | None = None
    q: str | None = None
    closing_after: date | None = None
    closing_before: date | None = None
    include_expired: bool = False
    indexable: bool | None = None
    education_level: list[str] | None = None
    gender: str | None = None


def _like(term: str) -> str:
    """User text as a literal ILIKE pattern (%, _ and \\ escaped)."""
    escaped = term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


def _vacancy_conditions(f: ListingFilters) -> list:
    conds = []
    if f.field:
        conds.append(Vacancy.field.in_(f.field))
    if f.bps_min is not None or f.bps_max is not None:
        lo, hi = f.bps_min or 1, f.bps_max or 22
        conds.append(and_(Vacancy.bps_min.is_not(None), Vacancy.bps_min <= hi, Vacancy.bps_max >= lo))
    if f.education_level:
        conds.append(Vacancy.education_levels.overlap(f.education_level))
    if f.gender:
        if f.gender == "female":
            conds.append(Vacancy.gender.in_(["any", "female"]))
        elif f.gender == "male":
            conds.append(Vacancy.gender.in_(["any", "male"]))
        else:
            conds.append(Vacancy.gender == f.gender)
    return conds


def apply_listing_filters(stmt: Select, f: ListingFilters, today: date) -> Select:
    if f.status:
        stmt = stmt.where(Listing.status == f.status)
    if f.kind:
        stmt = stmt.where(Listing.kind.in_(f.kind))
    if f.source:
        stmt = stmt.where(Listing.source == f.source)
    if f.province:
        stmt = stmt.where(Listing.provinces.overlap(f.province))
    if f.city:
        stmt = stmt.where(Listing.cities.any(f.city))
    if not f.include_expired:
        stmt = stmt.where(or_(Listing.last_date.is_(None), Listing.last_date >= today))
    if f.indexable is not None:
        stmt = stmt.where(Listing.needs_review.is_(not f.indexable))
    if f.closing_after:
        stmt = stmt.where(Listing.last_date >= f.closing_after)
    if f.closing_before:
        stmt = stmt.where(Listing.last_date <= f.closing_before)
    vconds = _vacancy_conditions(f)
    if vconds:
        stmt = stmt.where(exists().where(Vacancy.listing_id == Listing.id, *vconds))
    if f.program_level:
        stmt = stmt.where(exists().where(Program.listing_id == Listing.id, Program.level.in_(f.program_level)))
    if f.q and f.q.strip():
        pattern = _like(f.q.strip())
        stmt = stmt.where(
            or_(
                Listing.source.ilike(pattern, escape="\\"),
                Listing.title.ilike(pattern, escape="\\"),
                Listing.organization.ilike(pattern, escape="\\"),
                Listing.department.ilike(pattern, escape="\\"),
                exists().where(Vacancy.listing_id == Listing.id, Vacancy.post_name.ilike(pattern, escape="\\")),
                exists().where(Program.listing_id == Listing.id, Program.name.ilike(pattern, escape="\\")),
            )
        )
    return stmt


def _post_aggregates(session: Session, listing_ids: list[int]) -> dict[int, dict]:
    """posts_count / seats / BPS range / fields for a page of listings, in two queries."""
    if not listing_ids:
        return {}
    agg = {i: {"posts_count": 0, "total_seats": None, "bps_min": None, "bps_max": None, "fields": []} for i in listing_ids}
    rows = session.execute(
        select(
            Vacancy.listing_id,
            func.count(Vacancy.id),
            func.sum(Vacancy.total_posts),
            func.min(Vacancy.bps_min),
            func.max(Vacancy.bps_max),
            func.array_remove(func.array_agg(distinct(Vacancy.field)), None),
        )
        .where(Vacancy.listing_id.in_(listing_ids))
        .group_by(Vacancy.listing_id)
    ).all()
    for lid, n, seats, lo, hi, fields in rows:
        agg[lid].update(posts_count=n, total_seats=seats, bps_min=lo, bps_max=hi, fields=sorted(fields or []))
    for lid, n in session.execute(
        select(Program.listing_id, func.count(Program.id)).where(Program.listing_id.in_(listing_ids)).group_by(Program.listing_id)
    ).all():
        agg[lid]["posts_count"] += n
    return agg


def summarize(listing: Listing, agg: dict, today: date) -> dict:
    data = {
        c: getattr(listing, c)
        for c in (
            "id",
            "source",
            "external_id",
            "url",
            "apply_url",
            "status",
            "kind",
            "title",
            "organization",
            "last_date",
            "last_date_at",
            "provinces",
            "cities",
            "first_seen_at",
        )
    }
    data["slug"] = listing_path_slug(listing.slug, listing.id) if listing.slug else None
    org = listing.org
    data["org"] = (
        {
            "slug": org.slug,
            "name": org.name,
            "short_name": org.short_name,
            "kind": org.kind,
            "official_url": org.official_url,
        }
        if org is not None
        else None
    )
    data["is_expired"] = bool(listing.last_date and listing.last_date < today)
    data["indexable"] = not listing.needs_review
    data["days_left"] = (listing.last_date - today).days if listing.last_date and not data["is_expired"] else None
    data["registration_open"] = (listing.advert_facts or {}).get("registration_open")
    data.update(agg)
    return data


def search_listings(session: Session, f: ListingFilters, sort: str, limit: int, offset: int, today: date):
    base = apply_listing_filters(select(Listing), f, today)
    total = session.scalar(select(func.count()).select_from(base.order_by(None).subquery()))
    listings = session.scalars(base.options(selectinload(Listing.org)).order_by(*SORTS[sort]).limit(limit).offset(offset)).all()
    agg = _post_aggregates(session, [l.id for l in listings])
    return [summarize(l, agg[l.id], today) for l in listings], total


def search_vacancies(session: Session, f: ListingFilters, limit: int, offset: int, today: date):
    """Posts (not listings) matching the filters, earliest deadline first."""
    stmt = select(Vacancy, Listing).join(Listing, Listing.id == Vacancy.listing_id)
    # Listing-level filters only; post-level ones (field, BPS, text) apply to each post itself
    listing_only = ListingFilters(
        **{**f.__dict__, "field": None, "bps_min": None, "bps_max": None, "education_level": None, "gender": None, "q": None}
    )
    stmt = apply_listing_filters(stmt, listing_only, today)
    for cond in _vacancy_conditions(f):
        stmt = stmt.where(cond)
    if f.q and f.q.strip():
        pattern = _like(f.q.strip())
        stmt = stmt.where(or_(Vacancy.post_name.ilike(pattern, escape="\\"), Listing.title.ilike(pattern, escape="\\")))
    total = session.scalar(select(func.count()).select_from(stmt.order_by(None).subquery()))
    rows = session.execute(
        stmt.options(selectinload(Listing.org))
        .order_by(Listing.last_date.asc().nulls_last(), Listing.id, Vacancy.position)
        .limit(limit)
        .offset(offset)
    ).all()
    agg = _post_aggregates(session, list({l.id for _, l in rows}))
    return [(v, summarize(l, agg[l.id], today)) for v, l in rows], total


def stats(session: Session, today: date) -> dict:
    live = and_(Listing.status == "open", or_(Listing.last_date.is_(None), Listing.last_date >= today))
    by_kind = dict(session.execute(select(Listing.kind, func.count()).where(live).group_by(Listing.kind)).all())
    posts, seats = session.execute(
        select(func.count(Vacancy.id), func.coalesce(func.sum(Vacancy.total_posts), 0))
        .join(Listing, Listing.id == Vacancy.listing_id)
        .where(live)
    ).one()
    closing = session.scalar(
        select(func.count()).select_from(Listing).where(live, Listing.last_date <= today + timedelta(days=7))
    )
    day_start = datetime.combine(today, time.min, tzinfo=PKT)
    checked_today = session.scalar(select(func.count()).select_from(Listing).where(Listing.scraped_at >= day_start)) or 0
    return {
        "open_listings": by_kind,
        "open_posts": posts,
        "open_seats": seats,
        "closing_in_7_days": closing,
        "checked_today": checked_today,
        "last_scraped_at": session.scalar(select(func.max(Listing.scraped_at))),
    }


def facets(session: Session, today: date) -> dict:
    live = and_(Listing.status == "open", or_(Listing.last_date.is_(None), Listing.last_date >= today))

    def rows(stmt):
        return [{"value": v, "count": c} for v, c in session.execute(stmt).all() if v]

    prov = func.unnest(Listing.provinces).label("p")
    city = func.unnest(Listing.cities).label("c")
    return {
        "kinds": rows(select(Listing.kind, func.count()).where(live).group_by(Listing.kind).order_by(func.count().desc())),
        "provinces": rows(select(prov, func.count()).where(live).group_by(prov).order_by(func.count().desc())),
        "cities": rows(select(city, func.count()).where(live).group_by(city).order_by(func.count().desc())),
        "fields": rows(
            select(Vacancy.field, func.count(distinct(Listing.id)))
            .join(Listing, Listing.id == Vacancy.listing_id)
            .where(live)
            .group_by(Vacancy.field)
            .order_by(func.count(distinct(Listing.id)).desc())
        ),
        "program_levels": rows(
            select(Program.level, func.count(distinct(Listing.id)))
            .join(Listing, Listing.id == Program.listing_id)
            .where(live)
            .group_by(Program.level)
            .order_by(func.count(distinct(Listing.id)).desc())
        ),
    }


def listing_summaries(session: Session, listing_ids: list[int], today: date | None = None) -> dict[int, dict]:
    """id -> summary for any set of listings, in three queries whatever its size."""
    today = today or date.today()
    listings = (
        session.scalars(select(Listing).options(selectinload(Listing.org)).where(Listing.id.in_(listing_ids))).all()
        if listing_ids
        else []
    )
    agg = _post_aggregates(session, [l.id for l in listings])
    return {l.id: summarize(l, agg[l.id], today) for l in listings}


def post_names(session: Session, vacancy_ids: list[int], program_ids: list[int]) -> dict[tuple[str, int], str]:
    """("v", id) / ("p", id) -> post or programme name, in at most two queries."""
    names = {}
    if vacancy_ids:
        rows = session.execute(select(Vacancy.id, Vacancy.post_name).where(Vacancy.id.in_(vacancy_ids)))
        names.update({("v", i): n for i, n in rows})
    if program_ids:
        rows = session.execute(select(Program.id, Program.name).where(Program.id.in_(program_ids)))
        names.update({("p", i): n for i, n in rows})
    return names


def matched_names(names: dict, vacancy_ids: list[int], program_ids: list[int]) -> list[str]:
    return [names[("v", i)] for i in vacancy_ids if ("v", i) in names] + [
        names[("p", i)] for i in program_ids if ("p", i) in names
    ]
