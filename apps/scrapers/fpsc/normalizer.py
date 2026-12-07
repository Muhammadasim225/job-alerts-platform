"""Normalize extracted FPSC GR cases into shared repository schema."""

from __future__ import annotations

import re
from datetime import UTC, datetime

from nts.normalizer import extract_bps

_AGE_PAIR_RE = re.compile(r"\b(\d{2})\s*[-–to]+\s*(\d{2})\b", re.I)
_RELAX_RE = re.compile(r"plus\s+(?:[a-z]+\s*)?\(?(\d+)\)?\s*years?\s+general\s+relaxation", re.I)
_PROVINCE_MAP = {
    "punjab": "Punjab",
    "sindh": "Sindh",
    "khyber pakhtunkhwa": "Khyber Pakhtunkhwa",
    "kpk": "Khyber Pakhtunkhwa",
    "balochistan": "Balochistan",
    "islamabad": "Islamabad",
    "ict": "Islamabad",
    "gilgit": "Gilgit-Baltistan",
    "ajk": "AJK",
    "azad kashmir": "AJK",
}
_CITY_LIST = (
    "Islamabad",
    "Rawalpindi",
    "Lahore",
    "Karachi",
    "Peshawar",
    "Quetta",
    "Multan",
    "Faisalabad",
    "Hyderabad",
    "Sukkur",
    "Gilgit",
    "Muzaffarabad",
)


def _extract_age(age_text: str | None) -> tuple[int | None, int | None]:
    if not age_text:
        return None, None
    m = _AGE_PAIR_RE.search(age_text)
    if not m:
        return None, None
    lo, hi = int(m.group(1)), int(m.group(2))
    if r := _RELAX_RE.search(age_text):
        hi += int(r.group(1))
    return lo, hi


def _extract_provinces(quota_text: str | None) -> list[str]:
    if not quota_text:
        return ["Federal"]
    low = quota_text.lower()
    found: list[str] = []
    for k, label in _PROVINCE_MAP.items():
        if k in low and label not in found:
            found.append(label)
    if not found or "merit" in low or "all pakistan" in low:
        if "Federal" not in found:
            found.insert(0, "Federal")
    return found


def _extract_cities(place_text: str | None) -> list[str]:
    if not place_text:
        return []
    low = place_text.lower()
    return [c for c in _CITY_LIST if c.lower() in low]


def _bps_fee(bps_min: int | None) -> int | None:
    """Standard FPSC GR application fee by BPS scale (BS-16/17: Rs 300, BS-18: Rs 750, BS-19: Rs 1200, BS-20+: Rs 1500)."""
    if bps_min is None:
        return None
    if bps_min <= 17:
        return 300
    if bps_min == 18:
        return 750
    if bps_min == 19:
        return 1200
    return 1500


def normalize_fpsc_case(
    case: dict,
    *,
    advert_title: str,
    advert_url: str,
    advert_path: str | None = None,
    announce_date: str | None = None,
    default_closing_date: str | None = None,
    test_date: str | None = None,
) -> dict:
    """Turn one FPSC PDF case dict into a normalized listing record."""
    case_no = (case.get("case_no") or "").strip()
    post_raw = (case.get("post_with_scale") or "").strip()
    post_name = re.sub(r",?\s*\b(Permanent|Temporary|Contract)\b.*$", "", post_raw, flags=re.I).strip() or post_raw
    department = (case.get("department") or "").strip()

    bps_list = extract_bps(post_raw)
    bps_min = min(bps_list) if bps_list else None
    bps_max = max(bps_list) if bps_list else None
    age_min, age_max = _extract_age(case.get("age_limit"))
    provinces = _extract_provinces(case.get("domicile_quota"))
    cities = _extract_cities(case.get("place_of_posting"))
    last_date = case.get("closing_date") or default_closing_date

    listing_id = f"fpsc-case-{re.sub(r'[^a-z0-9]+', '-', case_no.lower()).strip('-')}"
    title = f"{post_name}" + (f" – {department}" if department else "")

    vacancy = {
        "post_name": post_name,
        "post_name_raw": post_raw,
        "bps": bps_list,
        "bps_min": bps_min,
        "bps_max": bps_max,
        "field": None,
        "total_posts": case.get("total_posts"),
        "total_posts_shared": False,
        "fee_pkr": _bps_fee(bps_min),
        "age_min": age_min,
        "age_max": age_max,
        "qualification": case.get("qualification"),
        "experience": None,
        "experience_years_min": None,
        "mode": "Online",
        "details": case.get("domicile_quota") or case.get("place_of_posting"),
        "test_syllabus": [],
        "extracted_from": "advert_table",
    }

    return {
        "source": "fpsc",
        "listing_id": listing_id,
        "url": "https://www.fpsc.gov.pk/Jobs?section=GR",
        "apply_url": "https://cp.fpsc.gov.pk/gr_one/index.php",
        "status": "open",
        "kind": "job",
        "title": title,
        "organization": "Federal Public Service Commission (FPSC)",
        "department": department or None,
        "project_code": case_no or None,
        "last_date": last_date,
        "announce_date": announce_date,
        "test_date": test_date,
        "provinces": provinces,
        "cities": cities,
        "vacancies": [vacancy],
        "programs": [],
        "attachments": [
            {
                "name": advert_title,
                "url": advert_url,
                "path": advert_path,
                "kind": "advert",
            }
        ],
        "advert_facts": {
            "registration_open": True,
            "case_no": case_no,
            "domicile_quota": case.get("domicile_quota"),
            "place_of_posting": case.get("place_of_posting"),
            "vacancies_raw": case.get("vacancies_raw"),
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }
