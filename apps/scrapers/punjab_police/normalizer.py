"""Normalize Punjab Police job rows into shared repository schema."""

from __future__ import annotations

import hashlib
import re
from datetime import UTC, datetime

from nts.normalizer import extract_bps

_AGE_RANGE_RE = re.compile(r"\b(\d{2})\s*(?:[-–—]|to)\s*(\d{2})\s*(?:years?|yrs?)\b", re.I)
_EXP_YEARS_RE = re.compile(
    r"(?:minimum\s+(?:of\s+)?)?(?:\w+\s*\(\s*(\d{1,2})\s*\)|(\d{1,2}))\s*\+?\s*years?(?:\s+of)?\s+experience", re.I
)
_QUAL_LINE_RE = re.compile(
    r"((?:Masters?|Bachelor|BS|B\.?Sc|M\.?Sc|Intermediate|Matric|FA|F\.?Sc|LLB|PhD)[^\n]{10,220})",
    re.I,
)
_POSTS_COUNT_RE = re.compile(r"(?:no\.?\s*of\s*posts?|vacancies|posts?)\s*[:\-]?\s*(\d{1,5})\b", re.I)
_PUNJAB_CITIES = (
    "Lahore",
    "Rawalpindi",
    "Faisalabad",
    "Multan",
    "Gujranwala",
    "Sialkot",
    "Bahawalpur",
    "Sargodha",
    "Sheikhupura",
    "Gujrat",
    "Jhelum",
    "Sahiwal",
    "Rahim Yar Khan",
    "Dera Ghazi Khan",
    "Kasur",
    "Okara",
)


def _extract_pdf_facts(pdf_text: str | None) -> dict:
    if not pdf_text:
        return {}
    facts: dict = {}
    if m := _AGE_RANGE_RE.search(pdf_text):
        a1, a2 = int(m.group(1)), int(m.group(2))
        if 16 <= a1 <= a2 <= 65:
            facts["age_min"] = a1
            facts["age_max"] = a2
    if m := _EXP_YEARS_RE.search(pdf_text):
        yrs = int(m.group(1) or m.group(2))
        if 0 <= yrs <= 40:
            facts["experience_years_min"] = yrs
            facts["experience"] = m.group(0).strip()
    if m := _QUAL_LINE_RE.search(pdf_text):
        facts["qualification"] = " ".join(m.group(1).split()).rstrip("•.")
    if m := _POSTS_COUNT_RE.search(pdf_text):
        cnt = int(m.group(1))
        if 1 <= cnt <= 50000:
            facts["total_posts"] = cnt
    return facts


def _extract_cities(text: str) -> list[str]:
    found = [c for c in _PUNJAB_CITIES if re.search(rf"\b{re.escape(c)}\b", text, re.I)]
    return found or ["Lahore"]


def _infer_department(desc: str) -> str:
    low = desc.lower()
    if "safe cities" in low or "psca" in low:
        return "Punjab Safe Cities Authority (PSCA)"
    if "special branch" in low:
        return "Special Branch, Punjab Police"
    if "counter terrorism" in low or "ctd" in low:
        return "Counter Terrorism Department (CTD), Punjab"
    if "highway" in low or "php" in low:
        return "Punjab Highway Patrol (PHP)"
    return "Punjab Police Department"


def normalize_punjab_police_job(
    row: dict,
    *,
    local_pdf_path: str | None = None,
    table_posts: list[dict] | None = None,
    pdf_text: str | None = None,
) -> dict:
    """Turn one Punjab Police `/punjabpolice-jobs` row into a normalized listing record."""
    desc = (row.get("description") or "").strip()
    node_id = row.get("node_id")
    url_fallback = row.get("detail_url") or row.get("pdf_url") or desc
    listing_id = (
        f"punjab-police-{node_id}" if node_id else f"punjab-police-{hashlib.sha1(url_fallback.encode('utf-8')).hexdigest()[:8]}"
    )

    vacancies: list[dict] = []
    for p in table_posts or []:
        name = (p.get("name") or p.get("post_name") or "").strip()
        if not name:
            continue
        bps_list = extract_bps(f"{name} {p.get('bps') or ''}")
        vacancies.append(
            {
                "post_name": name,
                "post_name_raw": name,
                "bps": bps_list,
                "bps_min": min(bps_list) if bps_list else None,
                "bps_max": max(bps_list) if bps_list else None,
                "field": "security",
                "total_posts": p.get("total_posts"),
                "total_posts_shared": False,
                "fee_pkr": p.get("fee_pkr"),
                "age_min": p.get("age_min"),
                "age_max": p.get("age_max"),
                "qualification": p.get("qualification"),
                "experience": p.get("experience"),
                "experience_years_min": None,
                "mode": "Offline",
                "details": "Punjab Police Recruitment",
                "test_syllabus": [],
                "extracted_from": "advert_table",
            }
        )

    if not vacancies:
        pdf_facts = _extract_pdf_facts(pdf_text)
        bps_list = extract_bps(f"{desc} {(pdf_text or '')[:1500]}")
        vacancies.append(
            {
                "post_name": re.sub(
                    r"^Advertisement\s+for\s+(?:Internal\s+)?Recruitment\s+(?:for\s+the\s+Post\s+of|of)\s+", "", desc, flags=re.I
                ).strip()
                or desc,
                "post_name_raw": desc,
                "bps": bps_list,
                "bps_min": min(bps_list) if bps_list else None,
                "bps_max": max(bps_list) if bps_list else None,
                "field": "security",
                "total_posts": pdf_facts.get("total_posts"),
                "total_posts_shared": False,
                "fee_pkr": None,
                "age_min": pdf_facts.get("age_min"),
                "age_max": pdf_facts.get("age_max"),
                "qualification": pdf_facts.get("qualification") or "See official Punjab Police Advertisement PDF.",
                "experience": pdf_facts.get("experience"),
                "experience_years_min": pdf_facts.get("experience_years_min"),
                "mode": "Offline",
                "details": "Submit application as per official Punjab Police advertisement.",
                "test_syllabus": [],
                "extracted_from": "pdf_text" if pdf_facts else "portal_html",
            }
        )

    attachments = []
    if row.get("pdf_url"):
        attachments.append(
            {
                "name": desc,
                "url": row["pdf_url"],
                "path": local_pdf_path,
                "kind": "advert",
            }
        )

    return {
        "source": "punjab_police",
        "listing_id": listing_id,
        "url": row.get("detail_url") or "https://punjabpolice.gov.pk/punjabpolice-jobs",
        "apply_url": row.get("pdf_url") or row.get("detail_url") or "https://punjabpolice.gov.pk/punjabpolice-jobs",
        "status": row.get("status") or "open",
        "kind": "job",
        "title": desc,
        "organization": "Punjab Police",
        "department": _infer_department(desc),
        "project_code": node_id,
        "last_date": row.get("last_date"),
        "announce_date": None,
        "test_date": None,
        "provinces": ["Punjab"],
        "cities": _extract_cities(f"{desc} {(pdf_text or '')[:1500]}"),
        "vacancies": vacancies,
        "programs": [],
        "attachments": attachments,
        "advert_facts": {
            "registration_open": (row.get("status") == "open"),
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }
