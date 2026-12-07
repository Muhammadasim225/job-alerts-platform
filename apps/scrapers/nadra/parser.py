"""HTML parsers for NADRA Careers (`/JobListing/GetJobsList` cards and `/JobListing/JobDetail`)."""

from __future__ import annotations

import html as htmllib
import re
from datetime import date

from nadra.client import clean_nadra_url
from nts.normalizer import parse_date

_TAG_RE = re.compile(r"<[^>]+>")
_DETAIL_HREF_RE = re.compile(r'href=["\']([^"\']*JobListing/JobDetail[^"\']*)["\']', re.I)
_PDF_HREF_RE = re.compile(r'href=["\']([^"\']*Lookup/DownloadPdf[^"\']*)["\']', re.I)
_CARD_SPLIT_RE = re.compile(r'<div[^>]+class=["\'][^"\']*\bcards\b[^"\']*["\'][^>]*>', re.I)
_TABLE_RE = re.compile(r"<table[^>]*>(.*?)</table>", re.I | re.S)
_ROW_RE = re.compile(r"<tr[^>]*>(.*?)</tr>", re.I | re.S)
_CELL_RE = re.compile(r"<t[hd][^>]*>(.*?)</t[hd]>", re.I | re.S)

_OPEN_DATE_RE = re.compile(
    r"(?:Open(?:ing)?\s*Date|Posted\s*On)\s*[:\-]?\s*([0-9]{1,2}-[A-Za-z]{3,9}-20\d{2}|20\d{2}-\d{2}-\d{2})", re.I
)
_LAST_DATE_RE = re.compile(
    r"(?:Last\s*Date|Apply\s*Before|Closing\s*Date)\s*[:\-]?\s*([0-9]{1,2}-[A-Za-z]{3,9}-20\d{2}|20\d{2}-\d{2}-\d{2})", re.I
)
_AGE_RE = re.compile(r"Age\s*Limit\s*[:\-]?\s*(\d{2})\s*(?:Years?|Yrs?)?", re.I)
_QUAL_RE = re.compile(r"(?:Qualification|Education(?:al\s*Background)?)\s*[:\-]?\s*([^\n<]{3,200})", re.I)
_LOC_RE = re.compile(r"(?:Location|Job\s*Location)\s*[:\-]?\s*([^\n<]{2,150})", re.I)
_SALARY_RE = re.compile(r"(?:Salary\s*(?:Range|Package)?)\s*[:\-]?\s*(PKR[^\n<]{3,100})", re.I)
_EXP_RE = re.compile(r"(?:Professional\s*Experience|Experience)\s*[:\-]?\s*([^\n<]{5,240})", re.I)
_DOMICILE_RE = re.compile(r"(?:Domicile|Residents\s+from[^\n<]{5,120})", re.I)


def _clean(text: str) -> str:
    return " ".join(htmllib.unescape(_TAG_RE.sub(" ", text)).split())


def parse_nadra_cards(cards_html: str) -> list[dict]:
    """Parse server-rendered HTML cards returned by `/JobListing/GetJobsList`."""
    if not cards_html or not cards_html.strip():
        return []

    today_iso = date.today().isoformat()
    chunks = _CARD_SPLIT_RE.split(cards_html)
    # First chunk before first `<div class="cards...">` is ignored unless it holds a link
    items: list[dict] = []
    for chunk in chunks[1:] if len(chunks) > 1 else [cards_html]:
        href_m = _DETAIL_HREF_RE.search(chunk)
        if not href_m:
            continue
        raw_href = htmllib.unescape(href_m.group(1))
        try:
            detail_url = clean_nadra_url(raw_href)
        except ValueError:
            continue

        # Title is usually inside the anchor tag or first heading
        title_m = re.search(r"<a[^>]*JobDetail[^>]*>(.*?)</a>", chunk, re.I | re.S)
        if not title_m:
            title_m = re.search(r"<h[1-5][^>]*>(.*?)</h[1-5]>", chunk, re.I | re.S)
        title = _clean(title_m.group(1)) if title_m else ""
        if not title:
            continue

        plain = _clean(chunk)
        open_m = _OPEN_DATE_RE.search(plain)
        last_m = _LAST_DATE_RE.search(plain)
        age_m = _AGE_RE.search(plain)
        qual_m = _QUAL_RE.search(plain)
        loc_m = _LOC_RE.search(plain)

        open_date = parse_date(open_m.group(1)) if open_m else None
        last_date = parse_date(last_m.group(1)) if last_m else None
        status = "closed" if (last_date and last_date < today_iso) else "open"

        items.append(
            {
                "title": title,
                "detail_url": detail_url,
                "location_raw": loc_m.group(1).strip() if loc_m else "",
                "age_max": int(age_m.group(1)) if age_m else None,
                "qualification_raw": qual_m.group(1).strip() if qual_m else "",
                "open_date": open_date,
                "last_date": last_date,
                "status": status,
            }
        )
    return items


def parse_nadra_detail(detail_html: str) -> dict:
    """Parse `/JobListing/JobDetail?VacancyId=...` HTML for rich fields, multi-post tables, and PDFs."""
    plain = _clean(detail_html)
    last_m = _LAST_DATE_RE.search(plain)
    age_m = _AGE_RE.search(plain)
    loc_m = _LOC_RE.search(plain)
    sal_m = _SALARY_RE.search(plain)
    exp_m = _EXP_RE.search(plain)
    qual_m = _QUAL_RE.search(plain)
    dom_m = _DOMICILE_RE.search(plain)

    pdf_urls: list[str] = []
    seen_pdfs: set[str] = set()
    for m in _PDF_HREF_RE.finditer(detail_html):
        raw_url = htmllib.unescape(m.group(1))
        try:
            full = clean_nadra_url(raw_url)
        except ValueError:
            continue
        if full not in seen_pdfs:
            seen_pdfs.add(full)
            pdf_urls.append(full)

    table_posts: list[dict] = []
    for table in _TABLE_RE.findall(detail_html):
        rows = _ROW_RE.findall(table)
        if len(rows) < 2:
            continue
        headers = [_clean(c).lower() for c in _CELL_RE.findall(rows[0])]
        if not any("post" in h for h in headers):
            continue
        for row in rows[1:]:
            cells = [_clean(c) for c in _CELL_RE.findall(row)]
            if len(cells) < 2 or not cells[0]:
                continue
            post_cell = cells[0]
            age_row_m = re.search(r"(\d{2})\s*(?:Years?|Yrs?)", post_cell, re.I)
            clean_post = re.sub(r"\s*[-–(]?\s*(?:Age|Max\s*Age).*$", "", post_cell, flags=re.I).strip()
            table_posts.append(
                {
                    "post_name": clean_post or post_cell,
                    "post_name_raw": post_cell,
                    "age_max": int(age_row_m.group(1)) if age_row_m else None,
                    "qualification": cells[1] if len(cells) > 1 else "",
                    "district": cells[2] if len(cells) > 2 else "",
                    "job_location": cells[3] if len(cells) > 3 else "",
                }
            )

    return {
        "last_date": parse_date(last_m.group(1)) if last_m else None,
        "age_max": int(age_m.group(1)) if age_m else None,
        "location_raw": loc_m.group(1).strip() if loc_m else "",
        "salary_raw": sal_m.group(1).strip() if sal_m else None,
        "experience_raw": exp_m.group(1).strip() if exp_m else None,
        "qualification_raw": qual_m.group(1).strip() if qual_m else "",
        "domicile_raw": dom_m.group(0).strip() if dom_m else None,
        "pdf_urls": pdf_urls,
        "table_posts": table_posts,
        "plain_text": plain[:8000],
    }
