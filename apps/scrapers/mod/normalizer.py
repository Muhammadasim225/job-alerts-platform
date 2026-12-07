"""Normalize Ministry of Defence listings into shared LastBell schema."""

from __future__ import annotations

import hashlib
import re
from datetime import UTC, datetime

from nts.normalizer import extract_bps

_CITY_PROVINCE = (
    ("Rawalpindi", "Punjab"),
    ("Lahore", "Punjab"),
    ("Multan", "Punjab"),
    ("Gilgit", "Gilgit-Baltistan"),
    ("Karachi", "Sindh"),
    ("Quetta", "Balochistan"),
    ("Balochistan", "Balochistan"),
    ("Peshawar", "Khyber Pakhtunkhwa"),
    ("Islamabad", "Islamabad"),
)
_AGE_RANGE_RE = re.compile(r"\b(\d{2})\s*(?:[-–—]|to)\s*(\d{2})\s*(?:years?|yrs?)\b", re.I)
_POSTS_COUNT_RE = re.compile(r"(?:total\s+posts?|no\.?\s*of\s*posts?|vacancies)\s*[:\-]?\s*(\d{1,5})\b", re.I)


def _infer_location(text: str) -> tuple[list[str], list[str]]:
    provinces: list[str] = []
    cities: list[str] = []
    for token, prov in _CITY_PROVINCE:
        if re.search(rf"\b{re.escape(token)}\b", text, re.I):
            if prov not in provinces:
                provinces.append(prov)
            if token != "Balochistan" and token not in cities:
                cities.append(token)
    if not provinces:
        provinces = ["Islamabad"]
    if not cities:
        cities = ["Quetta"] if "Balochistan" in provinces else ["Rawalpindi" if "Punjab" in provinces else "Islamabad"]
    return provinces, cities


def _infer_department(title: str) -> str:
    low = title.lower()
    if "eme college" in low:
        return "EME College Rawalpindi (MoD)"
    if "ghq" in low or "os dte" in low:
        return "GHQ Rawalpindi (MoD)"
    if "pasb" in low:
        return "Pakistan Armed Services Board (PASB)"
    if "joint staff" in low:
        return "Joint Staff Headquarter (MoD)"
    if "606 regional workshop" in low:
        return "606 Regional Workshop EME Gilgit"
    return "Ministry of Defence (MoD)"


def normalize_mod_job(
    row: dict,
    *,
    local_pdf_path: str | None = None,
    pdf_text: str | None = None,
) -> dict:
    """Turn one MoD `/Jobs` row into a normalized LastBell record."""
    title = (row.get("title") or "").strip()
    detail_id = row.get("detail_id")
    fallback = row.get("detail_url") or row.get("pdf_url") or title
    listing_id = (
        f"mod-{detail_id[:20]}"
        if detail_id
        else f"mod-{hashlib.sha1(fallback.encode('utf-8')).hexdigest()[:10]}"
    )

    combined = f"{title}\n{(pdf_text or '')[:2000]}"
    provinces, cities = _infer_location(combined)
    bps_list = extract_bps(combined)

    age_min = None
    age_max = None
    if pdf_text and (m := _AGE_RANGE_RE.search(pdf_text)):
        a1, a2 = int(m.group(1)), int(m.group(2))
        if 16 <= a1 <= a2 <= 65:
            age_min, age_max = a1, a2

    total_posts = None
    if pdf_text and (m := _POSTS_COUNT_RE.search(pdf_text)):
        cnt = int(m.group(1))
        if 1 <= cnt <= 50000:
            total_posts = cnt

    attachments = []
    if row.get("pdf_url"):
        attachments.append(
            {
                "name": title,
                "url": row["pdf_url"],
                "path": local_pdf_path,
                "kind": "advert",
            }
        )

    return {
        "source": "mod",
        "listing_id": listing_id,
        "url": row.get("detail_url") or "https://www.mod.gov.pk/Jobs",
        "apply_url": row.get("pdf_url") or row.get("detail_url") or "https://www.mod.gov.pk/Jobs",
        "status": row.get("status") or "open",
        "kind": row.get("kind") or "job",
        "title": title,
        "organization": "Ministry of Defence",
        "department": _infer_department(title),
        "project_code": None,
        "last_date": row.get("last_date"),
        "announce_date": row.get("start_date"),
        "test_date": None,
        "provinces": provinces,
        "cities": cities,
        "vacancies": [
            {
                "post_name": title,
                "post_name_raw": title,
                "bps": bps_list,
                "bps_min": min(bps_list) if bps_list else None,
                "bps_max": max(bps_list) if bps_list else None,
                "field": "security",
                "total_posts": total_posts,
                "total_posts_shared": False,
                "fee_pkr": None,
                "age_min": age_min,
                "age_max": age_max,
                "qualification": "See official Ministry of Defence Advertisement PDF.",
                "experience": None,
                "experience_years_min": None,
                "mode": "Offline",
                "details": "Submit application as per official Ministry of Defence advertisement.",
                "test_syllabus": [],
                "extracted_from": "pdf_text" if pdf_text else "portal_html",
            }
        ],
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
