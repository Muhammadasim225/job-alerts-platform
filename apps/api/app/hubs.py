"""Queries for hubs (/v1/hubs), organizations (/v1/orgs), match-count and sitemaps."""

from datetime import date

from sqlalchemy import and_, exists, func, or_, select
from sqlalchemy.orm import Session, selectinload

from app import queries
from shared.matching import match_listing
from shared.models import HubSlug, Listing, Organization, Preference, Vacancy
from shared.slugs import listing_path_slug

INDEXABLE_THRESHOLD = 3


def _live_filter(today: date):
    return and_(Listing.status == "open", or_(Listing.last_date.is_(None), Listing.last_date >= today))


def _hub_condition(hub: HubSlug):
    if hub.kind in ("province", "region"):
        return Listing.provinces.overlap(hub.matches)
    if hub.kind == "city":
        cond = Listing.cities.overlap(hub.matches)
        if hub.province:
            # Disambiguate cities like Hyderabad (Sindh) when provinces are known
            cond = and_(cond, or_(Listing.provinces == [], Listing.provinces.any(hub.province)))
        return cond
    if hub.kind == "field":
        return exists().where(Vacancy.listing_id == Listing.id, Vacancy.field.in_(hub.matches))
    return Listing.id == -1


def _female_eligible_exists():
    return exists().where(Vacancy.listing_id == Listing.id, Vacancy.gender.in_(["any", "female"]))


def list_hubs(session: Session, today: date) -> list[dict]:
    """All hubs with open_count, female_count, indexable flag and last_scraped_at."""
    hubs = session.scalars(select(HubSlug).order_by(HubSlug.kind, HubSlug.slug)).all()
    live = _live_filter(today)
    out = []
    for h in hubs:
        cond = _hub_condition(h)
        open_count = session.scalar(select(func.count()).select_from(Listing).where(live, cond)) or 0
        female_count = (
            session.scalar(select(func.count()).select_from(Listing).where(live, cond, _female_eligible_exists())) or 0
        )
        last_scraped = session.scalar(select(func.max(Listing.scraped_at)).where(cond))
        out.append(
            {
                "slug": h.slug,
                "kind": h.kind,
                "label": h.label,
                "province": h.province,
                "nearby": list(h.nearby or []),
                "open_count": open_count,
                "female_count": female_count,
                "indexable": open_count >= INDEXABLE_THRESHOLD,
                "last_scraped_at": last_scraped,
            }
        )
    return out


def hub_detail(
    session: Session,
    kind: str,
    slug: str,
    f: queries.ListingFilters,
    sort: str,
    limit: int,
    offset: int,
    today: date,
) -> dict | None:
    hub = session.scalar(select(HubSlug).where(HubSlug.kind == kind, HubSlug.slug == slug))
    if hub is None:
        return None
    cond = _hub_condition(hub)
    live = _live_filter(today)

    open_count = session.scalar(select(func.count()).select_from(Listing).where(live, cond)) or 0
    female_count = (
        session.scalar(select(func.count()).select_from(Listing).where(live, cond, _female_eligible_exists())) or 0
    )
    last_scraped = session.scalar(select(func.max(Listing.scraped_at)).where(cond))

    nearby_hubs = []
    if hub.nearby:
        rows = session.scalars(select(HubSlug).where(HubSlug.slug.in_(hub.nearby))).all()
        by_slug = {n.slug: n for n in rows}
        for nslug in hub.nearby:
            nh = by_slug.get(nslug)
            if nh is not None:
                ncount = session.scalar(select(func.count()).select_from(Listing).where(live, _hub_condition(nh))) or 0
                nearby_hubs.append({"slug": nh.slug, "kind": nh.kind, "label": nh.label, "open_count": ncount})

    last_closed_row = session.scalar(
        select(Listing)
        .options(selectinload(Listing.org))
        .where(cond, or_(Listing.status == "closed", Listing.last_date < today))
        .order_by(Listing.last_date.desc().nulls_last(), Listing.id.desc())
        .limit(1)
    )
    last_closed = None
    if last_closed_row is not None:
        agg = queries._post_aggregates(session, [last_closed_row.id])[last_closed_row.id]
        last_closed = queries.summarize(last_closed_row, agg, today)

    base = queries.apply_listing_filters(select(Listing).where(cond), f, today)
    total = session.scalar(select(func.count()).select_from(base.order_by(None).subquery())) or 0
    listings = session.scalars(
        base.options(selectinload(Listing.org)).order_by(*queries.SORTS[sort]).limit(limit).offset(offset)
    ).all()
    agg = queries._post_aggregates(session, [l.id for l in listings])

    return {
        "hub": {
            "slug": hub.slug,
            "kind": hub.kind,
            "label": hub.label,
            "province": hub.province,
            "nearby": list(hub.nearby or []),
            "open_count": open_count,
            "female_count": female_count,
            "indexable": open_count >= INDEXABLE_THRESHOLD,
            "last_scraped_at": last_scraped,
        },
        "nearby": nearby_hubs,
        "last_closed": last_closed,
        "listings": {
            "items": [queries.summarize(l, agg[l.id], today) for l in listings],
            "total": total,
            "limit": limit,
            "offset": offset,
        },
    }


def org_detail(
    session: Session,
    slug: str,
    f: queries.ListingFilters,
    sort: str,
    limit: int,
    offset: int,
    today: date,
) -> dict | None:
    org = session.scalar(select(Organization).where(Organization.slug == slug))
    if org is None:
        return None
    live = _live_filter(today)
    open_count = session.scalar(select(func.count()).select_from(Listing).where(Listing.organization_id == org.id, live)) or 0
    closed_count = (
        session.scalar(
            select(func.count())
            .select_from(Listing)
            .where(Listing.organization_id == org.id, or_(Listing.status == "closed", Listing.last_date < today))
        )
        or 0
    )

    base = queries.apply_listing_filters(select(Listing).where(Listing.organization_id == org.id), f, today)
    total = session.scalar(select(func.count()).select_from(base.order_by(None).subquery())) or 0
    listings = session.scalars(
        base.options(selectinload(Listing.org)).order_by(*queries.SORTS[sort]).limit(limit).offset(offset)
    ).all()
    agg = queries._post_aggregates(session, [l.id for l in listings])
    return {
        "org": org,
        "open_count": open_count,
        "closed_count": closed_count,
        "indexable": open_count >= INDEXABLE_THRESHOLD,
        "listings": {
            "items": [queries.summarize(l, agg[l.id], today) for l in listings],
            "total": total,
            "limit": limit,
            "offset": offset,
        },
    }


def match_count(
    session: Session,
    *,
    kinds: list[str] | None,
    provinces: list[str] | None,
    fields: list[str] | None,
    bps_min: int | None,
    bps_max: int | None,
    program_levels: list[str] | None,
    keywords: list[str] | None,
    age: int | None,
    max_experience_years: int | None,
    today: date,
) -> int:
    pref = Preference(
        kinds=kinds or ["job"],
        provinces=provinces or [],
        fields=fields or [],
        bps_min=bps_min,
        bps_max=bps_max,
        program_levels=program_levels or [],
        keywords=keywords or [],
        age=age,
        max_experience_years=max_experience_years,
    )
    listings = session.scalars(
        select(Listing)
        .where(_live_filter(today))
        .options(selectinload(Listing.vacancies), selectinload(Listing.programs))
    ).all()
    return sum(1 for l in listings if match_listing(l, pref, today) is not None)


def sitemap_entries(session: Session, kind: str, today: date) -> list[dict]:
    if kind == "listings":
        rows = session.execute(
            select(Listing.id, Listing.slug, Listing.kind, Listing.updated_at)
            .where(Listing.needs_review.is_(False), Listing.slug.is_not(None))
            .order_by(Listing.id.desc())
        ).all()
        return [
            {"slug": listing_path_slug(slug, lid), "kind": lkind, "updated_at": updated_at}
            for lid, slug, lkind, updated_at in rows
        ]
    if kind == "hubs":
        return [
            {"slug": h["slug"], "kind": h["kind"], "updated_at": h["last_scraped_at"]}
            for h in list_hubs(session, today)
            if h["indexable"]
        ]
    if kind == "orgs":
        live = _live_filter(today)
        rows = session.execute(
            select(Organization.slug, Organization.kind, Organization.updated_at, func.count(Listing.id))
            .join(Listing, and_(Listing.organization_id == Organization.id, live), isouter=True)
            .group_by(Organization.id)
            .having(func.count(Listing.id) >= INDEXABLE_THRESHOLD)
            .order_by(Organization.slug)
        ).all()
        return [{"slug": slug, "kind": okind, "updated_at": updated_at} for slug, okind, updated_at, _ in rows]
    return []

