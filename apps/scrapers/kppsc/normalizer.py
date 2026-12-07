"""Normalize KPPSC advertisement posts into shared repository schema."""

from __future__ import annotations

import re
from datetime import UTC, date, datetime


def _norm_gender(raw: str | None) -> str | None:
    if not raw:
        return None
    low = raw.lower().strip()
    if "both" in low or (re.search(r"\bmale\b", low) and re.search(r"\bfemale\b", low)):
        return "both"
    if "female" in low or low == "f":
        return "female"
    if re.search(r"\bmale\b", low) or low == "m":
        return "male"
    return None


def normalize_kppsc_post(
    post: dict,
    *,
    adv_no: str | None,
    last_date: str | None,
    fee_pkr: int | None,
    adv_pdf_url: str | None,
    local_pdf_path: str | None = None,
) -> dict:
    """Turn one KPPSC Serial No post into a normalized listing record."""
    serial_no = post["serial_no"]
    adv_slug = re.sub(r"[^a-z0-9]+", "-", (adv_no or "latest").lower()).strip("-")
    listing_id = f"kppsc-adv-{adv_slug}-sr-{serial_no}"

    post_name = post["post_name"].strip()
    department = (post.get("department") or "").strip()
    bps = post.get("bps")
    bps_str = f" (BPS-{bps})" if bps else ""
    title = f"{post_name}{bps_str}" + (f" – {department}" if department else "")

    status = "open"
    if last_date and last_date < date.today().isoformat():
        status = "closed"

    attachments = []
    if adv_pdf_url:
        attachments.append(
            {
                "name": f"KPPSC Advertisement No. {adv_no or ''}".strip(),
                "url": adv_pdf_url,
                "path": local_pdf_path,
                "kind": "advert",
            }
        )

    return {
        "source": "kppsc",
        "listing_id": listing_id,
        "url": "https://www.kppsc.gov.pk/advertisement",
        "apply_url": "https://apply.kppsc.gov.pk/",
        "status": status,
        "kind": "job",
        "title": title,
        "organization": "Khyber Pakhtunkhwa Public Service Commission (KPPSC)",
        "department": department or None,
        "project_code": f"{adv_no} (Sr. {serial_no})" if adv_no else f"Sr. {serial_no}",
        "last_date": last_date,
        "announce_date": None,
        "test_date": None,
        "provinces": ["Khyber Pakhtunkhwa"],
        "cities": ["Peshawar"],
        "vacancies": [
            {
                "post_name": post_name,
                "post_name_raw": post_name,
                "bps": [bps] if bps else [],
                "bps_min": bps,
                "bps_max": bps,
                "field": None,
                "total_posts": post.get("total_posts"),
                "total_posts_shared": False,
                "fee_pkr": fee_pkr,
                "age_min": post.get("age_min"),
                "age_max": post.get("age_max"),
                "qualification": post.get("qualification"),
                "experience": None,
                "experience_years_min": None,
                "mode": "Online",
                "details": "Apply via KPPSC Online System (apply.kppsc.gov.pk)",
                "test_syllabus": [],
                "extracted_from": "portal_html",
            }
        ],
        "programs": [],
        "attachments": attachments,
        "advert_facts": {
            "registration_open": (status == "open"),
            "gender": _norm_gender(post.get("gender_raw")),
            "adv_no": adv_no,
            "serial_no": serial_no,
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }
