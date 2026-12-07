"""Normalize BPSC job advertisements into shared repository schema."""

from __future__ import annotations

import hashlib
import re
from datetime import UTC, date, datetime

from nts.normalizer import extract_bps, parse_date

_DEADLINE_RE = re.compile(
    r"(?:(?:closing|last)\s+date(?:\s+for\s+(?:submission|receipt)\s+of\s+applications)?|apply\s+(?:upto|by))\s*(?:is\s+)?[:\-]?\s*"
    r"(\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s+20\d{2}|\d{1,2}[-./]\d{1,2}[-./]20\d{2})",
    re.I,
)


def extract_deadline_from_pdf_text(text: str | None) -> str | None:
    if not text:
        return None
    if m := _DEADLINE_RE.search(text):
        return parse_date(m.group(1).replace(".", "-"))
    return None


def normalize_bpsc_job(
    job: dict,
    *,
    local_file_path: str | None = None,
    pdf_text: str | None = None,
) -> dict:
    """Turn one BPSC job row into a normalized listing record."""
    title_raw = (job.get("title") or "").strip()
    adv_no = job.get("adv_no")
    file_url = job.get("file_url") or "https://www.bpsc.gob.pk/BPSC/pages?jobs"
    url_hash = hashlib.sha1(file_url.encode("utf-8")).hexdigest()[:8]

    if adv_no:
        slug_part = re.sub(r"[^a-z0-9]+", "-", adv_no.lower()).strip("-")
        listing_id = f"bpsc-adv-{slug_part}"
        clean_title = f"BPSC Advertisement No. {adv_no} – Balochistan Govt Recruitment"
    else:
        listing_id = f"bpsc-notice-{url_hash}"
        clean_title = f"BPSC {title_raw}"

    last_date = job.get("last_date") or extract_deadline_from_pdf_text(pdf_text)
    status = job.get("status") or "open"
    if last_date and last_date < date.today().isoformat():
        status = "closed"

    bps_list = extract_bps(f"{title_raw} {(pdf_text or '')[:1500]}") or [16, 17]

    return {
        "source": "bpsc",
        "listing_id": listing_id,
        "url": "https://www.bpsc.gob.pk/BPSC/pages?jobs",
        "apply_url": "https://www.bpsc.gob.pk/apply_now",
        "status": status,
        "kind": "job",
        "title": clean_title,
        "organization": "Balochistan Public Service Commission (BPSC)",
        "department": "Government of Balochistan",
        "project_code": adv_no or None,
        "last_date": last_date,
        "announce_date": job.get("announce_date"),
        "test_date": None,
        "provinces": ["Balochistan"],
        "cities": ["Quetta"],
        "vacancies": [
            {
                "post_name": adv_no and f"Various Posts (Advt {adv_no})" or title_raw,
                "post_name_raw": title_raw,
                "bps": bps_list,
                "bps_min": min(bps_list),
                "bps_max": max(bps_list),
                "field": None,
                "total_posts": None,
                "total_posts_shared": False,
                "fee_pkr": None,
                "age_min": 18,
                "age_max": 30,
                "qualification": "See official BPSC Advertisement / Addendum for post-wise criteria.",
                "experience": None,
                "experience_years_min": None,
                "mode": "Online",
                "details": "Apply via BPSC Online Portal (bpsc.gob.pk/apply_now)",
                "test_syllabus": [],
                "extracted_from": "portal_html",
            }
        ],
        "programs": [],
        "attachments": [
            {
                "name": title_raw,
                "url": file_url,
                "path": local_file_path,
                "kind": "advert",
            }
        ],
        "advert_facts": {
            "registration_open": (status == "open"),
            "adv_no": adv_no,
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }
