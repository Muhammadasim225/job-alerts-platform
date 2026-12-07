"""Normalize SPSC Advertisements (+ optional OCR-extracted posts) into shared repository schema."""

from __future__ import annotations

import re
from datetime import UTC, datetime

from nts.normalizer import extract_bps


def normalize_spsc_advert(
    adv: dict,
    *,
    table_posts: list[dict] | None = None,
    local_pdf_path: str | None = None,
) -> dict:
    """Turn one SPSC Advertisement entry into a normalized listing record."""
    adv_no = (adv.get("adv_no") or "").strip()
    slug_part = re.sub(r"[^a-z0-9]+", "-", adv_no.lower()).strip("-") or "adv"
    listing_id = f"spsc-adv-{slug_part}"

    vacancies: list[dict] = []
    for row in table_posts or []:
        name = (row.get("name") or row.get("post_name") or "").strip()
        if not name:
            continue
        bps_list = extract_bps(f"{name} {row.get('bps') or ''}")
        vacancies.append(
            {
                "post_name": name,
                "post_name_raw": name,
                "bps": bps_list,
                "bps_min": min(bps_list) if bps_list else None,
                "bps_max": max(bps_list) if bps_list else None,
                "field": None,
                "total_posts": row.get("total_posts"),
                "total_posts_shared": False,
                "fee_pkr": row.get("fee_pkr") or 500,
                "age_min": row.get("age_min"),
                "age_max": row.get("age_max"),
                "qualification": row.get("qualification"),
                "experience": row.get("experience"),
                "experience_years_min": None,
                "mode": "Online",
                "details": row.get("department") or "Sindh Government Departments",
                "test_syllabus": [],
                "extracted_from": "advert_table",
            }
        )

    if not vacancies:
        vacancies.append(
            {
                "post_name": f"Various Posts (Advertisement No. {adv_no})",
                "post_name_raw": adv.get("title") or f"Advertisement {adv_no}",
                "bps": [16, 17],
                "bps_min": 16,
                "bps_max": 17,
                "field": None,
                "total_posts": None,
                "total_posts_shared": False,
                "fee_pkr": 500,
                "age_min": 21,
                "age_max": 30,
                "qualification": "See official SPSC Advertisement PDF for post-wise criteria.",
                "experience": None,
                "experience_years_min": None,
                "mode": "Online",
                "details": "Apply via SPSC Candidate Portal (spsc.gov.pk/candidate_portal)",
                "test_syllabus": [],
                "extracted_from": "portal_html",
            }
        )

    return {
        "source": "spsc",
        "listing_id": listing_id,
        "url": "https://spsc.gov.pk/advertisement.php",
        "apply_url": "https://spsc.gov.pk/candidate_portal/",
        "status": adv.get("status") or "open",
        "kind": "job",
        "title": f"SPSC Advertisement No. {adv_no} – Sindh Govt Recruitment 2026",
        "organization": "Sindh Public Service Commission (SPSC)",
        "department": "Government of Sindh",
        "project_code": adv_no or None,
        "last_date": adv.get("last_date"),
        "announce_date": None,
        "test_date": None,
        "provinces": ["Sindh"],
        "cities": ["Karachi", "Hyderabad", "Sukkur", "Larkana"],
        "vacancies": vacancies,
        "programs": [],
        "attachments": [
            {
                "name": adv.get("title") or f"SPSC Advertisement {adv_no}",
                "url": adv["pdf_url"],
                "path": local_pdf_path,
                "kind": "advert",
            }
        ],
        "advert_facts": {
            "registration_open": (adv.get("status") == "open"),
            "adv_no": adv_no,
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }
