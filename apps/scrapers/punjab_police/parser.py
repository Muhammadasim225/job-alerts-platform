"""HTML parser for `https://punjabpolice.gov.pk/punjabpolice-jobs`."""

from __future__ import annotations

import html as htmllib
import re
from datetime import date

from nts.normalizer import parse_date
from punjab_police.client import clean_pp_url

_TABLE_RE = re.compile(r"<table[^>]*>(.*?)</table>", re.I | re.S)
_ROW_RE = re.compile(r"<tr[^>]*>(.*?)</tr>", re.I | re.S)
_CELL_RE = re.compile(r"<t[hd][^>]*>(.*?)</t[hd]>", re.I | re.S)
_TAG_RE = re.compile(r"<[^>]+>")
_HREF_RE = re.compile(r'href=["\']([^"\']+)["\']', re.I)
_NODE_RE = re.compile(r"/node/(\d+)", re.I)


def _clean(text: str) -> str:
    return " ".join(htmllib.unescape(_TAG_RE.sub(" ", text)).split())


def parse_punjab_police_jobs(html_text: str) -> list[dict]:
    """Parse Punjab Police `/punjabpolice-jobs` table rows."""
    today_iso = date.today().isoformat()
    items: list[dict] = []

    for table in _TABLE_RE.findall(html_text):
        rows = _ROW_RE.findall(table)
        if len(rows) < 2:
            continue
        headers = [_clean(c).lower() for c in _CELL_RE.findall(rows[0])]
        if "description" not in headers or "application last date" not in headers:
            continue

        for row in rows[1:]:
            raw_cells = _CELL_RE.findall(row)
            if len(raw_cells) < 3:
                continue
            desc = _clean(raw_cells[0])
            last_date_raw = _clean(raw_cells[1])
            last_date = parse_date(last_date_raw)

            pdf_m = _HREF_RE.search(raw_cells[2])
            pdf_url = clean_pp_url(htmllib.unescape(pdf_m.group(1))) if pdf_m else None

            detail_url = None
            node_id = None
            if len(raw_cells) >= 4:
                det_m = _HREF_RE.search(raw_cells[3])
                if det_m:
                    detail_url = clean_pp_url(htmllib.unescape(det_m.group(1)))
                    if nm := _NODE_RE.search(detail_url):
                        node_id = nm.group(1)

            status = "open"
            if last_date and last_date < today_iso:
                status = "closed"

            items.append(
                {
                    "node_id": node_id,
                    "description": desc,
                    "last_date_raw": last_date_raw,
                    "last_date": last_date,
                    "status": status,
                    "pdf_url": pdf_url,
                    "detail_url": detail_url,
                }
            )
    return items
