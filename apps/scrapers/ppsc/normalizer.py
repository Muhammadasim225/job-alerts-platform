"""Normalize scraped PPSC job rows + PostApplied details into shared repository schema."""

from __future__ import annotations

import re
from datetime import UTC, datetime

from nts.normalizer import extract_bps, parse_date

_AGE_NUM_RE = re.compile(r"\b(\d{2})\b")
_PUNJAB_CITIES = (
    "Lahore",
    "Rawalpindi",
    "Multan",
    "Faisalabad",
    "Gujranwala",
    "Bahawalpur",
    "Sargodha",
    "Sialkot",
    "Dera Ghazi Khan",
    "Sahiwal",
    "Gujrat",
    "Sheikhupura",
    "Kasur",
    "Okara",
    "Jhang",
    "Rahim Yar Khan",
    "Attock",
    "Chakwal",
    "Jhelum",
    "Mianwali",
    "Vehari",
    "Khanewal",
    "Muzaffargarh",
)


def _extract_age_bounds(age_raw: str | None) -> tuple[int | None, int | None]:
    if not age_raw:
        return None, None
    nums = [int(n) for n in _AGE_NUM_RE.findall(age_raw) if 16 <= int(n) <= 65]
    if not nums:
        return None, None
    return min(nums), max(nums)


def _extract_gender(gender_raw: str | None) -> str | None:
    if not gender_raw:
        return None
    low = gender_raw.lower()
    has_m = "male" in low and "female" not in low.replace("female", "")
    has_f = "female" in low
    if ("male" in low and "female" in low) or "both" in low:
        return "both"
    if has_f and not has_m:
        return "female"
    if "male" in low:
        return "male"
    return None


def _extract_cities(place_of_posting: str | None) -> list[str]:
    if not place_of_posting:
        return []
    low = place_of_posting.lower()
    return [c for c in _PUNJAB_CITIES if c.lower() in low]


def normalize_ppsc_job(
    row: dict,
    detail: dict | None = None,
    advert: dict[str, str] | None = None,
    pdf_case_info: dict | None = None,
) -> dict:
    """Turn one PPSC `Jobs.aspx` row (+ optional `PostApplied.aspx` detail) into a normalized listing record."""
    detail = detail or {}
    case_no = (detail.get("case_no") or row.get("case_no") or "").strip()
    ad_no = (detail.get("ad_no") or row.get("ad_no") or "").strip()
    post_name = (row.get("post_name") or "").strip()
    department = (detail.get("department") or row.get("department") or "").strip()
    pay_scale = (detail.get("pay_scale") or "").strip()
    bps_list = extract_bps(f"{pay_scale} {post_name}")
    bps_min = min(bps_list) if bps_list else None
    bps_max = max(bps_list) if bps_list else None
    age_min, age_max = _extract_age_bounds(detail.get("age_raw"))
    gender = _extract_gender(detail.get("gender_raw"))
    cities = _extract_cities(detail.get("place_of_posting"))

    title_scale = f" ({pay_scale})" if pay_scale and pay_scale.lower() not in post_name.lower() else ""
    title = f"{post_name}{title_scale}" + (f" – {department}" if department else "")
    listing_id = f"ppsc-case-{re.sub(r'[^a-z0-9]+', '-', case_no.lower()).strip('-')}"

    pdf_case_info = pdf_case_info or {}
    syllabus = pdf_case_info.get("syllabus") or []
    syllabus_text = pdf_case_info.get("syllabus_text") or None

    attachments = []
    if advert and advert.get("url"):
        attachments.append(
            {
                "name": advert.get("title") or f"PPSC Advertisement {ad_no}",
                "url": advert["url"],
                "path": advert.get("path"),
                "kind": "advert",
            }
        )

    vacancy = {
        "post_name": post_name,
        "post_name_raw": post_name,
        "bps": bps_list,
        "bps_min": bps_min,
        "bps_max": bps_max,
        "field": None,
        "total_posts": detail.get("total_posts"),
        "total_posts_shared": False,
        "fee_pkr": row.get("fee_pkr"),
        "age_min": age_min,
        "age_max": age_max,
        "qualification": detail.get("qualification"),
        "experience": detail.get("experience"),
        "experience_years_min": None,
        "mode": "Online",
        "details": detail.get("place_of_posting"),
        "test_syllabus": syllabus,
        "extracted_from": "portal_html",
    }

    return {
        "source": "ppsc",
        "listing_id": listing_id,
        "url": f"https://www.ppsc.gop.pk/Jobs.aspx?case={case_no}",
        "apply_url": "https://www.ppsc.gop.pk/Jobs.aspx",
        "status": "open",
        "kind": "job",
        "title": title,
        "organization": "Punjab Public Service Commission (PPSC)",
        "department": department or None,
        "project_code": case_no or None,
        "last_date": parse_date(row.get("closing_date_raw")),
        "announce_date": parse_date(row.get("ad_date_raw")),
        "test_date": None,
        "provinces": ["Punjab"],
        "cities": cities,
        "vacancies": [vacancy],
        "programs": [],
        "attachments": attachments,
        "advert_facts": {
            "registration_open": True,
            "gender": gender,
            "ad_no": ad_no,
            "case_no": case_no,
            "place_of_posting": detail.get("place_of_posting"),
            "syllabus_note": syllabus_text,
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }
