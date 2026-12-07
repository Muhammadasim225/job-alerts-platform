"""HTML table parser for `https://www.mod.gov.pk/Jobs`."""

from __future__ import annotations

import html as htmllib
import re
from datetime import date, datetime

from mod.client import clean_mod_url
from nts.normalizer import parse_date

_TABLE_RE = re.compile(r"<table[^>]*>(.*?)</table>", re.I | re.S)
_ROW_RE = re.compile(r"<tr[^>]*>(.*?)</tr>", re.I | re.S)
_CELL_RE = re.compile(r"<t[hd][^>]*>(.*?)</t[hd]>", re.I | re.S)
_TAG_RE = re.compile(r"<[^>]+>")
_HREF_RE = re.compile(r'href=["\']([^"\']+)["\']', re.I)
_DETAIL_ID_RE = re.compile(r"/JobDetail/([A-Za-z0-9_-]+)", re.I)
_US_DATE_RE = re.compile(r"^(\d{1,2})/(\d{1,2})/(\d{4})$")


def _clean(text: str) -> str:
    return " ".join(htmllib.unescape(_TAG_RE.sub(" ", text)).split())


def parse_mod_date(raw: str | None) -> str | None:
    """Parse MoD dates (`MM/DD/YYYY` e.g. `11/25/2026` or `2/15/2026`) into ISO YYYY-MM-DD."""
    if not raw:
        return None
    cleaned = raw.strip()
    if m := _US_DATE_RE.match(cleaned):
        month, day, year = int(m.group(1)), int(m.group(2)), int(m.group(3))
        try:
            return date(year, month, day).isoformat()
        except ValueError:
            pass
    return parse_date(cleaned)


def classify_mod_kind(title: str) -> str:
    low = title.lower()
    if any(k in low for k in ("schedule of interview", "interview schedule", "written test", "roll no")):
        return "test"
    return "job"


def parse_mod_jobs(html_text: str) -> list[dict]:
    """Parse MoD `/Jobs` table rows (`Sr.no. | Title | Start Date | Last Date | Download`)."""
    today_iso = date.today().isoformat()
    items: list[dict] = []

    for table in _TABLE_RE.findall(html_text):
        rows = _ROW_RE.findall(table)
        if len(rows) < 2:
            continue
        headers = [_clean(c).lower() for c in _CELL_RE.findall(rows[0])]
        if "title" not in headers or "last date" not in headers:
            continue

        for row in rows[1:]:
            raw_cells = _CELL_RE.findall(row)
            if len(raw_cells) < 5:
                continue

            title = _clean(raw_cells[1])
            if not title:
                continue

            start_date = parse_mod_date(_clean(raw_cells[2]))
            last_date = parse_mod_date(_clean(raw_cells[3]))

            detail_url = None
            detail_id = None
            if det_m := _HREF_RE.search(raw_cells[1]):
                try:
                    detail_url = clean_mod_url(htmllib.unescape(det_m.group(1)))
                    if id_m := _DETAIL_ID_RE.search(detail_url):
                        detail_id = id_m.group(1)
                except ValueError:
                    detail_url = None

            pdf_url = None
            if pdf_m := _HREF_RE.search(raw_cells[4]):
                try:
                    pdf_url = clean_mod_url(htmllib.unescape(pdf_m.group(1)))
                except ValueError:
                    pdf_url = None

            status = "closed" if (last_date and last_date < today_iso) else "open"

            items.append(
                {
                    "detail_id": detail_id,
                    "title": title,
                    "kind": classify_mod_kind(title),
                    "start_date": start_date,
                    "last_date": last_date,
                    "status": status,
                    "detail_url": detail_url,
                    "pdf_url": pdf_url,
                }
            )
    return items
