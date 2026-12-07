"""Shared schema, validation, normalization, and ingest for NADRA desktop sync (§7).

Uses pure Python stdlib + SQLAlchemy so `packages/shared` needs no extra dependencies.
"""

from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass, field
from datetime import UTC, date, datetime
from urllib.parse import urlparse

from sqlalchemy import select
from sqlalchemy.orm import Session

from shared.models import Listing
from shared.repository import upsert_listing

_CITY_PROVINCE_MAP = {
    "islamabad": ("Islamabad", "Islamabad"),
    "rawalpindi": ("Rawalpindi", "Punjab"),
    "lahore": ("Lahore", "Punjab"),
    "multan": ("Multan", "Punjab"),
    "faisalabad": ("Faisalabad", "Punjab"),
    "gujranwala": ("Gujranwala", "Punjab"),
    "sargodha": ("Sargodha", "Punjab"),
    "bahawalpur": ("Bahawalpur", "Punjab"),
    "karachi": ("Karachi", "Sindh"),
    "kotri": ("Kotri", "Sindh"),
    "mirpur khas": ("Mirpur Khas", "Sindh"),
    "hyderabad": ("Hyderabad", "Sindh"),
    "sukkur": ("Sukkur", "Sindh"),
    "quetta": ("Quetta", "Balochistan"),
    "chaghi": ("Chaghi", "Balochistan"),
    "peshawar": ("Peshawar", "Khyber Pakhtunkhwa"),
    "abbottabad": ("Abbottabad", "Khyber Pakhtunkhwa"),
    "mardan": ("Mardan", "Khyber Pakhtunkhwa"),
    "gilgit": ("Gilgit", "Gilgit-Baltistan"),
    "muzaffarabad": ("Muzaffarabad", "Azad Kashmir"),
}
_ALL_PROVINCES = ["Islamabad", "Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan"]
_AGE_MAX_RE = re.compile(r"(\d{2})\s*(?:years?|yrs?)", re.I)
_SHA256_RE = re.compile(r"^[0-9a-f]{64}$", re.I)


def _is_nadra_careers_url(url: str) -> bool:
    try:
        parsed = urlparse(url.strip())
    except Exception:
        return False
    return parsed.scheme.lower() == "https" and (parsed.hostname or "").lower() == "careers.nadra.gov.pk"


def external_id_for_vacancy(vacancy_id: str) -> str:
    clean = vacancy_id.strip()
    candidate = f"nadra-{clean}"
    if len(candidate) <= 120:
        return candidate
    return f"nadra-{hashlib.sha1(clean.encode('utf-8')).hexdigest()[:24]}"


def stable_external_id(title: str, location: str | None) -> str:
    """Deterministic external_id independent of ASP.NET's rotating VacancyId and deadline extensions."""
    key = "|".join(
        [
            " ".join(title.lower().split()),
            " ".join((location or "").lower().split()),
        ]
    )
    return f"nadra-{hashlib.sha1(key.encode('utf-8')).hexdigest()[:12]}"


@dataclass
class NadraSyncListing:
    vacancy_id: str
    title: str
    deadline: date
    detail_url: str
    scraped_at: datetime
    department_or_region: str | None = None
    location: str | None = None
    job_type: str | None = "Contractual"
    posts_text: str | None = None
    qualification: str | None = None
    age_limit: str | None = None
    experience: str | None = None
    advertisement_date: date | None = None
    pid_number: str | None = None
    apply_url: str | None = None
    ad_pdf_url: str | None = None
    ad_pdf_sha256: str | None = None
    tor_url: str | None = None


@dataclass
class NadraSyncEnvelope:
    run_id: str
    operator_id: str
    started_at: datetime
    finished_at: datetime
    schema_version: int = 1
    source_portal: str = "https://careers.nadra.gov.pk/JobListing"
    listings: list[dict] = field(default_factory=list)
    listings_closed: list[str] = field(default_factory=list)


def validate_sync_listing(raw: dict) -> NadraSyncListing:
    if not isinstance(raw, dict):
        raise ValueError("Listing entry must be a JSON object")
    vid = str(raw.get("vacancy_id") or "").strip()
    if not vid:
        raise ValueError("vacancy_id is required")
    title = str(raw.get("title") or "").strip()
    if len(title) < 2:
        raise ValueError("title is required")
    detail_url = str(raw.get("detail_url") or "").strip()
    if not _is_nadra_careers_url(detail_url):
        raise ValueError("detail_url must be https://careers.nadra.gov.pk/...")
    try:
        deadline = date.fromisoformat(str(raw.get("deadline") or "")[:10])
    except ValueError as exc:
        raise ValueError("deadline must be a valid ISO date (YYYY-MM-DD)") from exc
    try:
        scraped_at = datetime.fromisoformat(str(raw.get("scraped_at") or ""))
    except ValueError as exc:
        raise ValueError("scraped_at must be a valid ISO timestamp") from exc

    adv_date = None
    if raw.get("advertisement_date"):
        adv_date = date.fromisoformat(str(raw["advertisement_date"])[:10])

    ad_pdf_url = (raw.get("ad_pdf_url") or "").strip() or None
    if ad_pdf_url and not _is_nadra_careers_url(ad_pdf_url):
        raise ValueError("ad_pdf_url must be under https://careers.nadra.gov.pk/")
    ad_pdf_sha256 = (raw.get("ad_pdf_sha256") or "").strip() or None
    if ad_pdf_url and (not ad_pdf_sha256 or not _SHA256_RE.match(ad_pdf_sha256)):
        raise ValueError("valid 64-char ad_pdf_sha256 is required whenever ad_pdf_url is present")

    apply_url = (raw.get("apply_url") or "").strip() or None
    if apply_url and not _is_nadra_careers_url(apply_url):
        raise ValueError("apply_url must be under https://careers.nadra.gov.pk/")
    tor_url = (raw.get("tor_url") or "").strip() or None
    if tor_url and not _is_nadra_careers_url(tor_url):
        raise ValueError("tor_url must be under https://careers.nadra.gov.pk/")

    return NadraSyncListing(
        vacancy_id=vid,
        title=title,
        deadline=deadline,
        detail_url=detail_url,
        scraped_at=scraped_at,
        department_or_region=raw.get("department_or_region"),
        location=raw.get("location"),
        job_type=raw.get("job_type") or "Contractual",
        posts_text=raw.get("posts_text"),
        qualification=raw.get("qualification"),
        age_limit=raw.get("age_limit"),
        experience=raw.get("experience"),
        advertisement_date=adv_date,
        pid_number=raw.get("pid_number"),
        apply_url=apply_url,
        ad_pdf_url=ad_pdf_url,
        ad_pdf_sha256=ad_pdf_sha256,
        tor_url=tor_url,
    )


def _map_locations(location_raw: str | None, region_raw: str | None, title: str) -> tuple[list[str], list[str]]:
    hay = f"{location_raw or ''} {region_raw or ''} {title}".lower()
    if re.search(r"\bntl\b|\bnational\b", hay):
        return list(_ALL_PROVINCES), ["Islamabad"]
    provinces: list[str] = []
    cities: list[str] = []
    for token, (city, prov) in _CITY_PROVINCE_MAP.items():
        if token in hay:
            if prov not in provinces:
                provinces.append(prov)
            if city not in cities:
                cities.append(city)
    return provinces or ["Islamabad"], cities or ["Islamabad"]


def sync_listing_to_record(item: NadraSyncListing, envelope: NadraSyncEnvelope) -> dict:
    """Convert one validated desktop-sync listing into the shared repository schema."""
    ext_id = stable_external_id(item.title, item.location or item.department_or_region)
    provinces, cities = _map_locations(item.location, item.department_or_region, item.title)

    age_max = None
    if item.age_limit and (m := _AGE_MAX_RE.search(item.age_limit)):
        age_max = int(m.group(1))

    today_iso = date.today().isoformat()
    last_date_iso = item.deadline.isoformat()
    status = "closed" if last_date_iso < today_iso else "open"

    attachments = []
    if item.ad_pdf_url:
        attachments.append(
            {
                "name": f"{item.title} Advertisement",
                "url": item.ad_pdf_url,
                "sha256": item.ad_pdf_sha256,
                "role": "advert",
            }
        )

    return {
        "source": "nadra",
        "listing_id": ext_id,
        "url": item.detail_url,
        "apply_url": item.apply_url or item.detail_url,
        "status": status,
        "kind": "job",
        "title": item.title.strip(),
        "organization": "NADRA",
        "department": item.department_or_region or "National Database and Registration Authority",
        "project_code": item.pid_number,
        "last_date": last_date_iso,
        "announce_date": item.advertisement_date.isoformat() if item.advertisement_date else None,
        "test_date": None,
        "provinces": provinces,
        "cities": cities,
        "vacancies": [
            {
                "post_name": item.posts_text or item.title.strip(),
                "post_name_raw": item.posts_text or item.title.strip(),
                "bps": [],
                "bps_min": None,
                "bps_max": None,
                "field": "administration",
                "total_posts": None,
                "total_posts_shared": False,
                "fee_pkr": None,
                "age_min": 18,
                "age_max": age_max,
                "qualification": item.qualification or "See official NADRA Careers Portal.",
                "experience": item.experience,
                "experience_years_min": None,
                "mode": "Online",
                "details": f"Apply online via {item.apply_url or item.detail_url}",
                "test_syllabus": [],
                "extracted_from": "desktop_sync",
            }
        ],
        "programs": [],
        "attachments": attachments,
        "advert_facts": {
            "registration_open": (status == "open"),
            "job_type": item.job_type or "Contractual",
            "pid_number": item.pid_number,
            "tor_url": item.tor_url,
            "sync_run_id": envelope.run_id,
            "operator_id": envelope.operator_id,
            "sync_source": "careers-portal-sync",
        },
        "scraped_at": item.scraped_at.isoformat(),
        "normalized_at": datetime.now(UTC).isoformat(),
    }


def ingest_nadra_sync(session: Session, envelope: NadraSyncEnvelope) -> dict:
    """Validate and upsert each listing individually; flag disappeared rows as needs_recheck."""
    accepted = 0
    created = 0
    updated = 0
    rejected: list[dict] = []

    for idx, raw_item in enumerate(envelope.listings):
        try:
            item = validate_sync_listing(raw_item)
        except ValueError as exc:
            rejected.append(
                {
                    "index": idx,
                    "vacancy_id": raw_item.get("vacancy_id") if isinstance(raw_item, dict) else None,
                    "reason": str(exc),
                }
            )
            continue

        record = sync_listing_to_record(item, envelope)
        res = upsert_listing(session, record)
        accepted += 1
        if res.is_new:
            created += 1
        elif res.changed_fields or res.events:
            updated += 1

    flagged = 0
    if envelope.listings_closed:
        ext_ids = [v if v.startswith("nadra-") else external_id_for_vacancy(v) for v in envelope.listings_closed if v]
        rows = session.scalars(
            select(Listing).where(Listing.source == "nadra", Listing.external_id.in_(ext_ids), Listing.status == "open")
        ).all()
        for row in rows:
            row.needs_recheck = True
            row.verification_status = "needs_recheck"
            flagged += 1

    session.flush()
    return {
        "run_id": envelope.run_id,
        "operator_id": envelope.operator_id,
        "accepted": accepted,
        "created": created,
        "updated": updated,
        "needs_recheck_flagged": flagged,
        "rejected": rejected,
    }
