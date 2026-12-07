"""Normalize FIA Careers, NPFTAS, and NJP FIA listings into shared LastBell schema."""

from __future__ import annotations

import hashlib
import re
from datetime import UTC, datetime

from nts.normalizer import extract_bps, parse_date

_DEADLINE_RE = re.compile(
    r"(?:last\s*date|closing\s*date|apply\s*(?:before|upto|by))\s*[:\-]?\s*"
    r"(\d{1,2}[-/ ][A-Za-z0-9]{2,9}[-/ ]20\d{2}|\d{1,2}\s+[A-Za-z]{3,9},?\s+20\d{2})",
    re.I,
)


def _infer_org(title: str, pdf_text: str | None = None) -> tuple[str, str]:
    hay = f"{title} {(pdf_text or '')[:1200]}".lower()
    if "federal investigation agency" in hay or re.search(r"\bfia\b", hay):
        return "Federal Investigation Agency", "Federal Investigation Agency (FIA)"
    if "islamabad capital territory police" in hay or "ict police" in hay or "dolphin force" in hay:
        return "Islamabad Police", "Islamabad Capital Territory (ICT) Police"
    return "Federal Investigation Agency", "NPF-TAS Recruitment"


def normalize_fia_item(
    item: dict,
    *,
    local_pdf_path: str | None = None,
    pdf_text: str | None = None,
) -> dict:
    """Normalize an item from `fia_careers`, `npftas`, or `njp_fia`."""
    channel = item["channel"]
    title = item["title"].strip()

    if channel == "npftas":
        org_name, dept_name = _infer_org(title, pdf_text)
        source = "fia" if org_name == "Federal Investigation Agency" else "npftas"
        listing_id = f"npftas-{item['project_id']}"
        url = item["detail_url"]
        apply_url = "https://npftas.pk/register"
        mode = "Online"
    elif channel == "njp_fia":
        org_name, dept_name = "Federal Investigation Agency", item.get("employer") or "Federal Investigation Agency (FIA)"
        source = "fia"
        listing_id = f"njp-fia-{item['job_id']}"
        url = item["detail_url"]
        apply_url = "https://njp.gov.pk/login"
        mode = "Online"
    else:
        org_name, dept_name = "Federal Investigation Agency", "Federal Investigation Agency (FIA)"
        source = "fia"
        listing_id = f"fia-{hashlib.sha1(item['url'].encode('utf-8')).hexdigest()[:10]}"
        url = item["url"]
        apply_url = item["url"]
        mode = "Online"

    last_date = item.get("last_date")
    if not last_date and pdf_text and (m := _DEADLINE_RE.search(pdf_text)):
        last_date = parse_date(m.group(1))

    vacancies: list[dict] = []
    for p in item.get("posts") or []:
        vacancies.append(
            {
                "post_name": p["post_name"],
                "post_name_raw": p.get("post_name_raw") or p["post_name"],
                "bps": p.get("bps") or [],
                "bps_min": min(p["bps"]) if p.get("bps") else None,
                "bps_max": max(p["bps"]) if p.get("bps") else None,
                "field": "security",
                "total_posts": None,
                "total_posts_shared": False,
                "fee_pkr": p.get("fee_pkr"),
                "age_min": p.get("age_min") or 18,
                "age_max": p.get("age_max"),
                "qualification": "See official advertisement PDF for post-wise eligibility.",
                "experience": None,
                "experience_years_min": None,
                "mode": mode,
                "details": f"Apply online via {apply_url}",
                "test_syllabus": [],
                "extracted_from": "portal_html",
            }
        )

    if not vacancies:
        bps_list = item.get("bps") or extract_bps(f"{title} {(pdf_text or '')[:1000]}")
        vacancies.append(
            {
                "post_name": title,
                "post_name_raw": title,
                "bps": bps_list,
                "bps_min": min(bps_list) if bps_list else None,
                "bps_max": max(bps_list) if bps_list else None,
                "field": "security",
                "total_posts": item.get("total_posts"),
                "total_posts_shared": False,
                "fee_pkr": None,
                "age_min": item.get("age_min"),
                "age_max": item.get("age_max"),
                "qualification": item.get("qualification") or "See official advertisement.",
                "experience": None,
                "experience_years_min": item.get("experience_years_min"),
                "mode": mode,
                "details": f"Apply via {apply_url}",
                "test_syllabus": [],
                "extracted_from": "portal_html",
            }
        )

    attachments = []
    if item.get("pdf_url"):
        attachments.append(
            {
                "name": f"{title} Advertisement",
                "url": item["pdf_url"],
                "path": local_pdf_path,
                "kind": "advert",
            }
        )

    place = item.get("place") or "Islamabad"
    cities = [place] if place else ["Islamabad"]

    return {
        "source": source,
        "listing_id": listing_id,
        "url": url,
        "apply_url": apply_url,
        "status": item.get("status") or "open",
        "kind": "job",
        "title": title,
        "organization": org_name,
        "department": dept_name,
        "project_code": item.get("project_id") or item.get("job_id"),
        "last_date": last_date,
        "announce_date": item.get("announce_date"),
        "test_date": None,
        "provinces": ["Islamabad"],
        "cities": cities,
        "vacancies": vacancies,
        "programs": [],
        "attachments": attachments,
        "advert_facts": {
            "registration_open": (item.get("status") == "open"),
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }
