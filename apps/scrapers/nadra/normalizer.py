"""Normalize NADRA Careers listings into the shared LastBell schema."""

from __future__ import annotations

import hashlib
import re
from datetime import UTC, date, datetime

from nts.normalizer import extract_bps

_EXP_YEARS_RE = re.compile(r"(\d{1,2})\s*\+?\s*years?", re.I)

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
    "clifton": ("Karachi", "Sindh"),
    "awami markaz": ("Karachi", "Sindh"),
    "shahra-e-faisal": ("Karachi", "Sindh"),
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


def map_nadra_locations(location_raw: str, title: str = "") -> tuple[list[str], list[str]]:
    """Map NADRA location text (e.g. `Islamabad-Hq`, `Ntl`, `Chaghi`, `Kotri | ...`) to (provinces, cities)."""
    hay = f"{location_raw} {title}".lower()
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

    if not provinces:
        provinces = ["Islamabad"]
    if not cities:
        cities = ["Islamabad"]
    return provinces, cities


def stable_nadra_listing_id(title: str, open_date: str | None, last_date: str | None, location_raw: str) -> str:
    """Deterministic listing_id independent of ASP.NET's rotating encrypted `VacancyId`."""
    key = "|".join(
        [
            " ".join(title.lower().split()),
            open_date or "",
            last_date or "",
            " ".join(location_raw.lower().split()),
        ]
    )
    return f"nadra-{hashlib.sha1(key.encode('utf-8')).hexdigest()[:12]}"


def _infer_field(title: str) -> str:
    low = title.lower()
    if any(k in low for k in ("cyber", "database", "data modeler", "software", "it ", "network", "developer", "data entry")):
        return "it"
    if any(k in low for k in ("audit", "finance", "account", "compliance", "grc")):
        return "finance"
    if any(k in low for k in ("engineer", "technical")):
        return "engineering"
    return "administration"


def normalize_nadra_job(
    card: dict,
    detail: dict | None = None,
    *,
    local_pdf_paths: list[str | None] | None = None,
) -> dict:
    """Turn one NADRA card + detail payload into a normalized LastBell record."""
    detail = detail or {}
    title = (card.get("title") or "").strip()
    location_raw = (detail.get("location_raw") or card.get("location_raw") or "").strip()
    open_date = card.get("open_date")
    last_date = detail.get("last_date") or card.get("last_date")

    status = card.get("status") or "open"
    if last_date and last_date < date.today().isoformat():
        status = "closed"

    listing_id = stable_nadra_listing_id(title, open_date, last_date, location_raw)
    provinces, cities = map_nadra_locations(location_raw, title)
    field = _infer_field(title)

    exp_raw = detail.get("experience_raw")
    exp_years = None
    if exp_raw and (m := _EXP_YEARS_RE.search(exp_raw)):
        exp_years = int(m.group(1))

    vacancies: list[dict] = []
    for p in detail.get("table_posts") or []:
        post_name = p["post_name"]
        bps_list = extract_bps(post_name)
        vacancies.append(
            {
                "post_name": post_name,
                "post_name_raw": p.get("post_name_raw") or post_name,
                "bps": bps_list,
                "bps_min": min(bps_list) if bps_list else None,
                "bps_max": max(bps_list) if bps_list else None,
                "field": _infer_field(post_name),
                "total_posts": None,
                "total_posts_shared": False,
                "fee_pkr": None,
                "age_min": 18,
                "age_max": p.get("age_max") or detail.get("age_max") or card.get("age_max"),
                "qualification": p.get("qualification")
                or detail.get("qualification_raw")
                or card.get("qualification_raw")
                or None,
                "experience": exp_raw,
                "experience_years_min": exp_years,
                "mode": "Online",
                "details": f"Location: {p.get('job_location') or location_raw}".strip(),
                "test_syllabus": [],
                "extracted_from": "portal_table",
            }
        )

    if not vacancies:
        bps_list = extract_bps(title)
        details_parts = [f"Location: {location_raw}"] if location_raw else []
        if detail.get("salary_raw"):
            details_parts.append(f"Salary: {detail['salary_raw']}")
        if detail.get("domicile_raw"):
            details_parts.append(detail["domicile_raw"])
        vacancies.append(
            {
                "post_name": re.sub(r"\s*\(Contractual\)\s*$", "", title, flags=re.I).strip() or title,
                "post_name_raw": title,
                "bps": bps_list,
                "bps_min": min(bps_list) if bps_list else None,
                "bps_max": max(bps_list) if bps_list else None,
                "field": field,
                "total_posts": None,
                "total_posts_shared": False,
                "fee_pkr": None,
                "age_min": 18,
                "age_max": detail.get("age_max") or card.get("age_max"),
                "qualification": detail.get("qualification_raw") or card.get("qualification_raw") or None,
                "experience": exp_raw,
                "experience_years_min": exp_years,
                "mode": "Online",
                "details": " | ".join(details_parts) or "Apply online via NADRA Careers Portal (PakID).",
                "test_syllabus": [],
                "extracted_from": "portal_html",
            }
        )

    attachments = []
    pdf_urls = detail.get("pdf_urls") or []
    paths = local_pdf_paths or [None] * len(pdf_urls)
    for idx, pdf_url in enumerate(pdf_urls):
        attachments.append(
            {
                "name": f"{title} Advertisement" if idx == 0 else f"{title} Document {idx + 1}",
                "url": pdf_url,
                "path": paths[idx] if idx < len(paths) else None,
                "kind": "advert",
            }
        )

    return {
        "source": "nadra",
        "listing_id": listing_id,
        "url": card.get("detail_url") or "https://careers.nadra.gov.pk/JobListing",
        "apply_url": card.get("detail_url") or "https://careers.nadra.gov.pk/JobListing",
        "status": status,
        "kind": "job",
        "title": title,
        "organization": "NADRA",
        "department": "National Database and Registration Authority",
        "project_code": None,
        "last_date": last_date,
        "announce_date": open_date,
        "test_date": None,
        "provinces": provinces,
        "cities": cities,
        "vacancies": vacancies,
        "programs": [],
        "attachments": attachments,
        "advert_facts": {
            "registration_open": (status == "open"),
            "salary": detail.get("salary_raw"),
            "domicile": detail.get("domicile_raw"),
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }
