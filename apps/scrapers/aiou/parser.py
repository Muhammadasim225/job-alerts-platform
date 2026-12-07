"""HTML and text parsers for AIOU (`careers.aiou.edu.pk` and `aiou.edu.pk/jobs`)."""

from __future__ import annotations

import html as htmllib
import re
import urllib.parse
from datetime import date, timedelta

from aiou.client import AIOU_BASE_URL, AIOU_CAREERS_URL, clean_aiou_url
from nts.normalizer import parse_date

_COMMENT_RE = re.compile(r"<!--.*?-->", re.S)
_TABLE_RE = re.compile(r"<table[^>]*>(.*?)</table>", re.I | re.S)
_ROW_RE = re.compile(r"<tr[^>]*>(.*?)</tr>", re.I | re.S)
_CELL_RE = re.compile(r"<t[hd][^>]*>(.*?)</t[hd]>", re.I | re.S)
_TAG_RE = re.compile(r"<[^>]+>")
_HREF_RE = re.compile(r'href=["\']([^"\']+)["\']', re.I)
_DETAIL_ID_RE = re.compile(r"/PublicJobDetails/(\d+)", re.I)

_BOX_CONTENT_RE = re.compile(
    r'<div\s+class=["\'][^"\']*\bbox-content\b[^"\']*["\'][^>]*>(.*?)</div>\s*</div>\s*</div>',
    re.I | re.S,
)
_BOX_TITLE_RE = re.compile(r'class=["\'][^"\']*\btitle\b[^"\']*["\'][^>]*>(.*?)</h\d>', re.I | re.S)
_YM_FOLDER_RE = re.compile(r"/sites/default/files/(\d{4}-\d{2})/", re.I)
_PROJECT_REF_RE = re.compile(r"\b(?:NRPU|IFG|PSF)[-\s#]*(\d{2,6}(?:-\d{1,4})?)\b", re.I)

_SKIP_TITLE_KEYWORDS = (
    "online job portal",
    "hec criteria for faculty appointment",
    "application form",
    "challan",
)
_ALLOWED_FILE_EXTS = {"pdf", "doc", "docx", "jpg", "jpeg", "png"}

_EXPLICIT_DEADLINE_RE = re.compile(
    r"(?:last\s+date(?:\s+to\s+apply)?|apply\s+before|closing\s+date|deadline)\s*[:\-]?\s*"
    r"([A-Za-z0-9,./\-\s]{6,30})",
    re.I,
)
_POSTED_ON_RE = re.compile(
    r"(?:posted\s+on|published\s+on|dated|date\s+of\s+publication)\s*[:\-]?\s*"
    r"(\d{1,2}[./-]\d{1,2}[./-]\d{4}|[A-Za-z]+\s+\d{1,2},?\s+\d{4}|\d{1,2}\s+[A-Za-z]+\s+\d{4})",
    re.I,
)
_RELATIVE_DAYS_RE = re.compile(
    r"within\s+(?:[a-z]+\s*\(\s*(\d{1,2})\s*\)|(\d{1,2}))\s+days?",
    re.I,
)
_EMAIL_RE = re.compile(r"([A-Za-z0-9._%+-]+@aiou\.edu\.pk)", re.I)
_STIPEND_RE = re.compile(
    r"(?:Rs\.?|PKR)\s*([0-9][0-9,]{3,8})(?:/-|\s*(?:per\s+month|p\.?m\.?|/month|/mo))",
    re.I,
)

_DETAIL_LABEL_RE = re.compile(
    r"<(?:td|th|div|span|strong|b|p|li)[^>]*>\s*"
    r"(Job\s+Posted\s+On|Apply\s+Before|Job\s+Type|Directorate|Pay\s+Scale|Qualification|Experience|Location|"
    r"Required\s+Qualification|Required\s+Experience)\s*:?\s*</[^>]+>\s*"
    r"<[^>]+>(.*?)</[^>]+>",
    re.I | re.S,
)


def _clean(text: str) -> str:
    return " ".join(htmllib.unescape(_TAG_RE.sub(" ", text)).split())


def parse_aiou_date(raw: str | None) -> str | None:
    """Parse AIOU dates (`DD-MM-YYYY`, `DD.MM.YYYY`, or named months) to ISO YYYY-MM-DD."""
    if not raw:
        return None
    cleaned = raw.strip().rstrip(".,;")
    if m := re.match(r"^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$", cleaned):
        day, month, year = int(m.group(1)), int(m.group(2)), int(m.group(3))
        try:
            return date(year, month, day).isoformat()
        except ValueError:
            pass
    return parse_date(cleaned)


def parse_portal_jobs(html_text: str) -> list[dict]:
    """Parse `careers.aiou.edu.pk/JobListing` table; returns [] when empty."""
    today_iso = date.today().isoformat()
    items: list[dict] = []

    for table in _TABLE_RE.findall(html_text):
        rows = _ROW_RE.findall(table)
        if not rows:
            continue
        headers = [_clean(c).lower() for c in _CELL_RE.findall(rows[0])]
        if "job title" not in headers or "pay scale" not in headers:
            continue

        col_idx = {h: i for i, h in enumerate(headers)}
        for row in rows[1:]:
            raw_cells = _CELL_RE.findall(row)
            if len(raw_cells) < 7:
                continue

            def _cell(name: str, default_idx: int, *, _col_idx=col_idx, _raw=raw_cells) -> str:
                idx = _col_idx.get(name, default_idx)
                return _clean(_raw[idx]) if idx < len(_raw) else ""

            title = _cell("job title", 0)
            if not title:
                continue

            pay_scale = _cell("pay scale", 1) or None
            qualification = _cell("qualification", 2) or None
            experience = _cell("experience", 3) or None
            location = _cell("location", 4) or None
            job_type = _cell("job type", 5) or None
            posts_raw = _cell("no. of posts", 6)
            no_of_posts = int(posts_raw) if posts_raw.isdigit() else None
            portal_status = _cell("status", 7) or None

            detail_url = None
            detail_id = None
            action_cell = raw_cells[col_idx.get("action", len(raw_cells) - 1)]
            if href_m := (_HREF_RE.search(action_cell) or _HREF_RE.search(raw_cells[0])):
                try:
                    detail_url = clean_aiou_url(htmllib.unescape(href_m.group(1)), base_url=AIOU_CAREERS_URL)
                    if id_m := _DETAIL_ID_RE.search(detail_url):
                        detail_id = id_m.group(1)
                except ValueError:
                    detail_url = None

            status = "closed" if (portal_status and "close" in portal_status.lower()) else "open"
            items.append(
                {
                    "channel": "portal",
                    "detail_id": detail_id,
                    "detail_url": detail_url,
                    "title": title,
                    "pay_scale": pay_scale,
                    "qualification": qualification,
                    "experience": experience,
                    "location": location,
                    "job_type": job_type,
                    "no_of_posts": no_of_posts,
                    "portal_status": portal_status,
                    "status": status,
                    "scraped_on": today_iso,
                }
            )
    return items


def parse_portal_detail(html_text: str, *, detail_url: str | None = None) -> dict:
    """Parse `careers.aiou.edu.pk/PublicJobDetails/<id>` detail fields."""
    fields: dict[str, str] = {}
    for label, value in _DETAIL_LABEL_RE.findall(html_text):
        key = " ".join(label.lower().split())
        val = _clean(value)
        if val and key not in fields:
            fields[key] = val

    posted_on = parse_aiou_date(fields.get("job posted on"))
    apply_before = parse_aiou_date(fields.get("apply before"))

    return {
        "detail_url": detail_url,
        "posted_on": posted_on,
        "apply_before": apply_before,
        "job_type": fields.get("job type"),
        "directorate": fields.get("directorate"),
        "pay_scale": fields.get("pay scale"),
        "qualification": fields.get("qualification"),
        "experience": fields.get("experience"),
        "location": fields.get("location"),
        "required_qualification": fields.get("required qualification"),
        "required_experience": fields.get("required experience"),
    }


def parse_noticeboard_jobs(html_text: str) -> list[dict]:
    """Parse `https://www.aiou.edu.pk/jobs` file cards, ignoring HTML comments and non-vacancy links."""
    stripped = _COMMENT_RE.sub("", html_text)
    marker = stripped.find("Jobs Currently Available")
    section = stripped[marker:] if marker >= 0 else stripped

    items: list[dict] = []
    seen_urls: set[str] = set()

    for block in _BOX_CONTENT_RE.findall(section):
        t_m = _BOX_TITLE_RE.search(block)
        a_m = _HREF_RE.search(block)
        if not t_m or not a_m:
            continue

        title = _clean(t_m.group(1)).rstrip('"').strip()
        raw_href = htmllib.unescape(a_m.group(1)).strip()
        if not title or not raw_href:
            continue

        low_title = title.lower()
        if any(skip in low_title for skip in _SKIP_TITLE_KEYWORDS):
            continue

        try:
            file_url = clean_aiou_url(raw_href, base_url=AIOU_BASE_URL)
        except ValueError:
            # Tolerates leaked private-IP links like 172.16.50.153 without failing the crawl
            continue

        if file_url in seen_urls:
            continue

        path = urllib.parse.urlsplit(file_url).path.lower()
        ext = path.rsplit(".", 1)[-1] if "." in path.rsplit("/", 1)[-1] else ""
        if ext not in _ALLOWED_FILE_EXTS:
            continue

        seen_urls.add(file_url)
        ym_m = _YM_FOLDER_RE.search(file_url)
        ref_m = _PROJECT_REF_RE.search(f"{title} {urllib.parse.unquote(file_url)}")

        items.append(
            {
                "channel": "noticeboard",
                "title": title,
                "file_url": file_url,
                "file_ext": ext,
                "posted_folder_ym": ym_m.group(1) if ym_m else None,
                "project_ref": ref_m.group(0).upper() if ref_m else None,
                "is_addendum": any(k in low_title for k in ("addendum", "corrigendum")),
            }
        )
    return items


def extract_posted_on_and_deadline(text: str | None) -> tuple[str | None, str | None, bool, str | None]:
    """Extract posted_on and deadline from ad text.

    Returns `(posted_on_iso, deadline_iso, deadline_computed, deadline_source_line)`.
    Relative deadlines ("within seven (07) days") are computed ONLY when an explicit
    posted/publication date is present in the text.
    """
    if not text:
        return None, None, False, None

    posted_on_iso: str | None = None
    if p_m := _POSTED_ON_RE.search(text):
        posted_on_iso = parse_aiou_date(p_m.group(1))

    if d_m := _EXPLICIT_DEADLINE_RE.search(text):
        snippet = d_m.group(1).strip()
        explicit_iso = parse_aiou_date(snippet)
        if explicit_iso:
            return posted_on_iso, explicit_iso, False, d_m.group(0).strip()

    if posted_on_iso and (r_m := _RELATIVE_DAYS_RE.search(text)):
        days = int(r_m.group(1) or r_m.group(2))
        if 1 <= days <= 90:
            computed = (date.fromisoformat(posted_on_iso) + timedelta(days=days)).isoformat()
            return posted_on_iso, computed, True, r_m.group(0).strip()

    return posted_on_iso, None, False, None


def extract_email_apply(text: str | None) -> str | None:
    if not text:
        return None
    if m := _EMAIL_RE.search(text):
        return m.group(1).lower()
    return None


def extract_salary_if_printed(text: str | None) -> str | None:
    """Return fixed monthly stipend ONLY if explicitly printed (e.g. NRPU project posts)."""
    if not text:
        return None
    if m := _STIPEND_RE.search(text):
        return f"PKR {m.group(1)}/month"
    return None
