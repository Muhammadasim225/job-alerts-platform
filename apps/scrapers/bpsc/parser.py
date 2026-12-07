"""HTML parsers for BPSC (`BPSC/pages?jobs`, `exams`, `interview`, `result`, `Syllabi`)."""

from __future__ import annotations

import html as htmllib
import re
from datetime import date
from urllib.parse import quote, urljoin

from bpsc.client import BPSC_BASE_URL
from nts.normalizer import parse_date

_TABLE_RE = re.compile(r"<table[^>]*>(.*?)</table>", re.I | re.S)
_ROW_RE = re.compile(r"<tr[^>]*>(.*?)</tr>", re.I | re.S)
_CELL_RE = re.compile(r"<t[hd][^>]*>(.*?)</t[hd]>", re.I | re.S)
_TAG_RE = re.compile(r"<[^>]+>")
_HREF_RE = re.compile(r'href=["\']([^"\']+)["\']', re.I)

_ADV_NO_RE = re.compile(r"Advertisement\s*(?:No\.?)?\s*(\d{1,2}[-/]\d{4})", re.I)
_EXTENDED_DATE_RE = re.compile(
    r"(?:extended\s+(?:up\s*to|till)|closing\s+date|last\s+date(?:\s+for\s+submission[^:]*?)?(?:\s+is)?)\s*[:\-]?\s*"
    r"(\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s+20\d{2}|\d{1,2}[-./]\d{1,2}[-./]20\d{2})",
    re.I,
)
_DATED_RE = re.compile(r"(?:Dated?|Date)\s*[:\-]?\s*(\d{1,2}[-./]\d{1,2}[-./]20\d{2}|\d{1,2}-[A-Za-z]+-20\d{2})", re.I)
_PAREN_DATE_RE = re.compile(r"\((\d{1,2}[-./](?:\d{1,2}|[A-Za-z]+)[-./]20\d{2})\)")
_NON_JOB_RE = re.compile(
    r"\b(withdrawal|cancellation|cancelled|website\s+maintain|fee\s+submission|locality\s+change|corrigendum)\b",
    re.I,
)


def _clean(text: str) -> str:
    return " ".join(htmllib.unescape(_TAG_RE.sub(" ", text)).split())


def _safe_url(base_url: str, href: str) -> str:
    return quote(urljoin(base_url, href.strip()), safe=":/?&=%#+,;@~")


def parse_bpsc_table(html_text: str, base_url: str = BPSC_BASE_URL, limit: int | None = None) -> list[dict]:
    """Parse Table #0 (`Title`, `Download`) on any `BPSC/pages?*` page."""
    rows_out: list[dict] = []
    for table in _TABLE_RE.findall(html_text):
        rows = _ROW_RE.findall(table)
        if len(rows) < 2:
            continue
        headers = [_clean(c).lower() for c in _CELL_RE.findall(rows[0])]
        if "title" not in headers or "download" not in headers:
            continue
        for row in rows[1:]:
            cells = [_clean(c) for c in _CELL_RE.findall(row)]
            if not cells or not cells[0]:
                continue
            href_m = _HREF_RE.search(row)
            file_url = _safe_url(base_url, href_m.group(1)) if href_m else None
            title = cells[0]
            dated = None
            if dm := (_DATED_RE.search(title) or _PAREN_DATE_RE.search(title)):
                dated = parse_date(dm.group(1).replace(".", "-"))
            rows_out.append({"title": title, "file_url": file_url, "date": dated})
            if limit and len(rows_out) >= limit:
                return rows_out
    return rows_out


def parse_bpsc_jobs(html_text: str, base_url: str = BPSC_BASE_URL) -> list[dict]:
    """Extract only actual job advertisements / addenda from `BPSC/pages?jobs`, excluding notices/withdrawals."""
    raw_rows = parse_bpsc_table(html_text, base_url=base_url)
    today_iso = date.today().isoformat()
    jobs: list[dict] = []
    for item in raw_rows:
        title = item["title"]
        if _NON_JOB_RE.search(title):
            continue
        if "advertisement" not in title.lower() and "addendum" not in title.lower():
            continue

        adv_m = _ADV_NO_RE.search(title)
        adv_no = adv_m.group(1).replace("-", "/") if adv_m else None

        last_date = None
        if em := _EXTENDED_DATE_RE.search(title):
            last_date = parse_date(em.group(1).replace(".", "-"))

        status = "open"
        if last_date and last_date < today_iso:
            status = "closed"

        jobs.append(
            {
                "title": title,
                "adv_no": adv_no,
                "announce_date": item["date"],
                "last_date": last_date,
                "status": status,
                "file_url": item["file_url"],
            }
        )
    return jobs
