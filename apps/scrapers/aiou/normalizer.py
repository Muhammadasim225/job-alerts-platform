"""Normalize AIOU portal and noticeboard items into shared LastBell schema."""

from __future__ import annotations

import hashlib
from datetime import UTC, date, datetime

from aiou.client import AIOU_CAREERS_URL
from aiou.parser import (
    extract_email_apply,
    extract_posted_on_and_deadline,
    extract_salary_if_printed,
)
from nts.normalizer import extract_bps

_PROVINCE_TOKENS = (
    ("Islamabad", "Islamabad"),
    ("Lahore", "Punjab"),
    ("Rawalpindi", "Punjab"),
    ("Multan", "Punjab"),
    ("Faisalabad", "Punjab"),
    ("Bahawalpur", "Punjab"),
    ("Karachi", "Sindh"),
    ("Hyderabad", "Sindh"),
    ("Sukkur", "Sindh"),
    ("Peshawar", "Khyber Pakhtunkhwa"),
    ("Abbottabad", "Khyber Pakhtunkhwa"),
    ("Quetta", "Balochistan"),
    ("Gilgit", "Gilgit-Baltistan"),
    ("Muzaffarabad", "Azad Jammu & Kashmir"),
)


def _infer_location(text: str) -> tuple[list[str], list[str]]:
    provinces: list[str] = []
    cities: list[str] = []
    low = text.lower()
    for city, prov in _PROVINCE_TOKENS:
        if city.lower() in low:
            if prov not in provinces:
                provinces.append(prov)
            if city not in cities:
                cities.append(city)
    if not provinces:
        provinces = ["Islamabad"]
    if not cities:
        cities = ["Islamabad"]
    return provinces, cities


def _infer_field(title: str) -> str:
    low = title.lower()
    if any(k in low for k in ("lecturer", "professor", "faculty", "tutor", "visiting")):
        return "education"
    if any(k in low for k in ("research", "nrpu", "psf", "ifg")):
        return "research"
    if any(k in low for k in ("driver", "naib qasid", "mali", "chowkidar", "attendant")):
        return "support"
    return "administration"


def _is_older_than_days(ym: str | None, days: int = 45) -> bool:
    if not ym:
        return False
    try:
        year, month = (int(p) for p in ym.split("-", 1))
        approx = date(year, month, 1)
        return (date.today() - approx).days > days
    except ValueError:
        return False


def normalize_aiou_portal_job(row: dict, *, detail: dict | None = None) -> dict:
    """Turn one `careers.aiou.edu.pk/JobListing` row (+ detail) into a LastBell record."""
    detail = detail or {}
    title = (row.get("title") or "").strip()
    detail_id = row.get("detail_id")
    detail_url = row.get("detail_url") or f"{AIOU_CAREERS_URL}JobListing"
    listing_id = (
        f"aiou-portal-{detail_id}"
        if detail_id
        else f"aiou-portal-{hashlib.sha1((detail_url + title).encode('utf-8')).hexdigest()[:10]}"
    )

    last_date = detail.get("apply_before")
    announce_date = detail.get("posted_on")
    today_iso = date.today().isoformat()
    status = row.get("status") or ("closed" if (last_date and last_date < today_iso) else "open")
    if last_date and last_date < today_iso:
        status = "closed"

    pay_scale = detail.get("pay_scale") or row.get("pay_scale") or ""
    bps_list = extract_bps(f"{title} {pay_scale}")
    location_text = detail.get("location") or row.get("location") or "Islamabad"
    provinces, cities = _infer_location(location_text)

    qualification = detail.get("required_qualification") or detail.get("qualification") or row.get("qualification")
    experience = detail.get("required_experience") or detail.get("experience") or row.get("experience")
    job_type = detail.get("job_type") or row.get("job_type")
    directorate = detail.get("directorate") or "Allama Iqbal Open University (AIOU)"

    return {
        "source": "aiou",
        "listing_id": listing_id,
        "url": detail_url,
        "apply_url": detail_url,
        "status": status,
        "kind": "job",
        "title": title,
        "organization": "Allama Iqbal Open University",
        "department": directorate,
        "project_code": None,
        "last_date": last_date,
        "announce_date": announce_date,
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
                "field": _infer_field(title),
                "total_posts": row.get("no_of_posts"),
                "total_posts_shared": False,
                "fee_pkr": None,
                "age_min": None,
                "age_max": None,
                "qualification": qualification or "See AIOU Career Portal (careers.aiou.edu.pk).",
                "experience": experience,
                "experience_years_min": None,
                "mode": "Online",
                "details": f"Apply online at careers.aiou.edu.pk ({job_type or 'AIOU'}).",
                "test_syllabus": [],
                "extracted_from": "portal_html",
            }
        ],
        "programs": [],
        "attachments": [],
        "advert_facts": {
            "provenance": "portal-table",
            "job_type": job_type,
            "registration_open": (status == "open"),
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }


def normalize_aiou_noticeboard_job(
    item: dict,
    *,
    local_file_path: str | None = None,
    file_text: str | None = None,
) -> dict:
    """Turn one `aiou.edu.pk/jobs` file notice into a normalized LastBell record."""
    title = (item.get("title") or "").strip()
    file_url = item["file_url"]
    file_ext = (item.get("file_ext") or "pdf").lower()
    listing_id = f"aiou-file-{hashlib.sha1(file_url.encode('utf-8')).hexdigest()[:12]}"

    posted_on, last_date, deadline_computed, deadline_source_line = extract_posted_on_and_deadline(file_text)
    email_apply = extract_email_apply(file_text)
    stipend = extract_salary_if_printed(file_text)

    today_iso = date.today().isoformat()
    if last_date:
        status = "closed" if last_date < today_iso else "open"
    elif _is_older_than_days(item.get("posted_folder_ym"), days=45):
        status = "closed"
    else:
        status = "open"

    combined = f"{title}\n{(file_text or '')[:2500]}"
    provinces, cities = _infer_location(combined)
    bps_list = extract_bps(combined)

    if file_ext == "pdf":
        provenance = "jobs-file-pdf"
    elif file_ext in ("jpg", "jpeg", "png"):
        provenance = "jobs-file-ocr"
    elif file_ext in ("doc", "docx"):
        provenance = "jobs-file-doc"
    else:
        provenance = "jobs-file-link"

    apply_url = f"mailto:{email_apply}" if email_apply else f"{AIOU_CAREERS_URL}JobListing"
    mode = "Email" if email_apply else "Online"
    details = (
        f"Apply by email to {email_apply} as per official AIOU notice."
        if email_apply
        else "See official AIOU advertisement attachment; apply via careers.aiou.edu.pk where applicable."
    )
    if stipend:
        details = f"{details} Stipend: {stipend}."

    return {
        "source": "aiou",
        "listing_id": listing_id,
        "url": file_url,
        "apply_url": apply_url,
        "status": status,
        "kind": "job",
        "title": title,
        "organization": "Allama Iqbal Open University",
        "department": "Allama Iqbal Open University (AIOU)",
        "project_code": item.get("project_ref"),
        "last_date": last_date,
        "announce_date": posted_on,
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
                "field": _infer_field(title),
                "total_posts": None,
                "total_posts_shared": False,
                "fee_pkr": None,
                "age_min": None,
                "age_max": None,
                "qualification": "See official AIOU advertisement file.",
                "experience": None,
                "experience_years_min": None,
                "mode": mode,
                "details": details,
                "test_syllabus": [],
                "extracted_from": "pdf_text" if file_text else "noticeboard_html",
            }
        ],
        "programs": [],
        "attachments": [
            {
                "name": title,
                "url": file_url,
                "path": local_file_path,
                "kind": "advert",
            }
        ],
        "advert_facts": {
            "provenance": provenance,
            "deadline_computed": deadline_computed,
            "deadline_source_line": deadline_source_line,
            "is_addendum": bool(item.get("is_addendum")),
            "posted_folder_ym": item.get("posted_folder_ym"),
            "stipend_printed": stipend,
            "registration_open": (status == "open"),
        },
        "parsed_text_path": None,
        "raw_html_path": None,
        "needs_review": False,
        "review_reasons": [],
        "normalized_at": datetime.now(UTC).isoformat(),
    }
