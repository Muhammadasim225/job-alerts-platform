"""HTML parsers for PPSC pages (Jobs.aspx, PostApplied.aspx, WrittenResults.aspx, FinalResults.aspx, ExamsSchedules.aspx)."""

from __future__ import annotations

import html as htmllib
import re
from urllib.parse import quote, urljoin

from ppsc.client import strip_session_id

_TABLE_RE = re.compile(r"<table[^>]*>(.*?)</table>", re.I | re.S)
_ROW_RE = re.compile(r"<tr[^>]*>(.*?)</tr>", re.I | re.S)
_CELL_RE = re.compile(r"<t[hd][^>]*>(.*?)</t[hd]>", re.I | re.S)
_TAG_RE = re.compile(r"<[^>]+>")
_HREF_RE = re.compile(r'href=["\']([^"\']+)["\']', re.I)
_POSTBACK_RE = re.compile(r"__doPostBack\('([^']+)'", re.I)
_AD_NUM_RE = re.compile(r"(\d{1,2})\s*[-/]\s*(20\d{2})")


def _clean(text: str) -> str:
    unescaped = htmllib.unescape(_TAG_RE.sub(" ", text))
    return " ".join(unescaped.split())


def _first_int(text: str | None) -> int | None:
    if not text:
        return None
    m = re.search(r"\d+", text.replace(",", ""))
    return int(m.group(0)) if m else None


def _safe_url(base_url: str, href: str) -> str:
    joined = urljoin(base_url, href.strip())
    return quote(strip_session_id(joined), safe=":/?&=%#+,;@~")


def parse_homepage_adverts(html_text: str, base_url: str) -> dict[str, dict[str, str]]:
    """Extract Advertisement PDF links keyed by normalized `ad_no` (e.g. `13/2026`)."""
    adverts: dict[str, dict[str, str]] = {}
    for m in re.finditer(r'<a[^>]+href=["\']([^"\']+\.pdf)["\'][^>]*>(.*?)</a>', html_text, re.I | re.S):
        href = m.group(1).strip()
        label = _clean(m.group(2))
        if "adds/" not in href.lower() and "advt" not in label.lower():
            continue
        ad_m = _AD_NUM_RE.search(label) or _AD_NUM_RE.search(href)
        if not ad_m:
            continue
        ad_no = f"{int(ad_m.group(1))}/{ad_m.group(2)}"
        adverts[ad_no] = {"title": label or f"Advertisement No {ad_no}", "url": _safe_url(base_url, href)}
    return adverts


def parse_jobs_table(html_text: str) -> list[dict]:
    """Parse PPSC `Jobs.aspx` open jobs GridView table."""
    jobs: list[dict] = []
    for table in _TABLE_RE.findall(html_text):
        rows = _ROW_RE.findall(table)
        if len(rows) < 2:
            continue
        headers = [_clean(c).upper() for c in _CELL_RE.findall(rows[0])]
        if "CASE NO" not in headers or "POST NAME" not in headers:
            continue

        for row in rows[1:]:
            raw_cells = _CELL_RE.findall(row)
            cells = [_clean(c) for c in raw_cells]
            if len(cells) < 8:
                continue
            unescaped_row = htmllib.unescape(row)
            pb_m = _POSTBACK_RE.search(unescaped_row)
            jobs.append(
                {
                    "sr_no": cells[0],
                    "ad_no": cells[1],
                    "case_no": cells[2],
                    "post_name": cells[3],
                    "fee_pkr": _first_int(cells[4]),
                    "department": cells[5],
                    "ad_date_raw": cells[6],
                    "closing_date_raw": cells[7],
                    "postback_target": pb_m.group(1) if pb_m else None,
                }
            )
    return jobs


def parse_post_detail(html_text: str) -> dict:
    """Parse `UsersReg/PostApplied.aspx` structured post detail table."""
    detail: dict = {}
    label_map = {
        "department": "department",
        "advertisement number": "ad_no",
        "case number": "case_no",
        "qualification": "qualification",
        "total number of posts": "total_posts",
        "posts for women": "posts_women",
        "posts for special persons": "posts_special",
        "posts for minorities": "posts_minorities",
        "special zone quota": "special_zone_quota",
        "other quota": "other_quota",
        "experience": "experience",
        "pay scale": "pay_scale",
        "age": "age_raw",
        "eligibililty": "gender_raw",  # PPSC's actual spelling in HTML
        "eligibility": "gender_raw",
        "place of posting": "place_of_posting",
        "additional requirement": "additional_requirement",
    }

    for table in _TABLE_RE.findall(html_text):
        for row in _ROW_RE.findall(table):
            cells = [_clean(c) for c in _CELL_RE.findall(row)]
            if len(cells) < 2:
                continue
            key_raw = cells[0].rstrip(":").strip().lower()
            mapped = label_map.get(key_raw)
            if not mapped:
                continue
            val = cells[1]
            if mapped in {"total_posts", "posts_women", "posts_special", "posts_minorities"}:
                detail[mapped] = _first_int(val)
            else:
                detail[mapped] = val
    return detail


def parse_results_table(html_text: str, result_kind: str, base_url: str, limit: int | None = None) -> list[dict]:
    """Parse `WrittenResults.aspx` or `FinalResults.aspx` table rows."""
    results: list[dict] = []
    for table in _TABLE_RE.findall(html_text):
        rows = _ROW_RE.findall(table)
        if len(rows) < 2:
            continue
        headers = [_clean(c).lower() for c in _CELL_RE.findall(rows[0])]
        if "case no" not in headers or "post" not in headers:
            continue

        for row in rows[1:]:
            cells = [_clean(c) for c in _CELL_RE.findall(row)]
            if len(cells) < 3:
                continue
            href_m = _HREF_RE.search(row)
            pdf_url = _safe_url(base_url, href_m.group(1)) if href_m else None
            results.append(
                {
                    "result_kind": result_kind,
                    "result_date_raw": cells[0],
                    "case_no": cells[1],
                    "post": cells[2],
                    "pdf_url": pdf_url,
                }
            )
            if limit and len(results) >= limit:
                return results
    return results


def parse_exam_schedule(html_text: str) -> list[dict]:
    """Parse `ExamsSchedules.aspx` table."""
    schedules: list[dict] = []
    for table in _TABLE_RE.findall(html_text):
        rows = _ROW_RE.findall(table)
        if len(rows) < 2:
            continue
        headers = [_clean(c).upper() for c in _CELL_RE.findall(rows[0])]
        if "CASE NO" not in headers or "SUBJECT" not in headers:
            continue
        for row in rows[1:]:
            cells = [_clean(c) for c in _CELL_RE.findall(row)]
            if len(cells) < 5:
                continue
            schedules.append(
                {
                    "date_raw": cells[0],
                    "subject": cells[1],
                    "department": cells[2],
                    "case_no": cells[3],
                    "time_raw": cells[4],
                }
            )
    return schedules
