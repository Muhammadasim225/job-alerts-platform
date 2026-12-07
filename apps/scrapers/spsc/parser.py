"""HTML parsers for SPSC `advertisement.php`, `written_test_results.php`, and `interview-results.php`."""

from __future__ import annotations

import html as htmllib
import re
from datetime import date
from urllib.parse import quote, urljoin

from spsc.client import SPSC_BASE_URL

_TAG_RE = re.compile(r"<[^>]+>")
_LINK_RE = re.compile(r'<a[^>]+href=["\']([^"\']+\.pdf)["\'][^>]*>(.*?)</a>', re.I | re.S)
_ADV_TITLE_RE = re.compile(r"Advertisement\s+(?:No\.?\s*)?(\d{1,2})/(\d{2,4})", re.I)
_CLOSING_DT_RE = re.compile(r"Closing(?:\s+dt)?:?\s*(\d{1,2})\.(\d{1,2})\.(\d{2,4})", re.I)
_CLOSED_ON_RE = re.compile(r"Closed\s+on\s*(\d{1,2})\.(\d{1,2})\.(\d{2,4})", re.I)


def _clean(text: str) -> str:
    return " ".join(htmllib.unescape(_TAG_RE.sub(" ", text)).split())


def _safe_url(base_url: str, href: str) -> str:
    return quote(urljoin(base_url, href.strip()), safe=":/?&=%#+,;@~")


def _parse_dotted_date(day_s: str, month_s: str, year_s: str) -> str | None:
    y = int(year_s)
    if y < 100:
        y += 2000
    try:
        return date(y, int(month_s), int(day_s)).isoformat()
    except ValueError:
        return None


def parse_advertisements(html_text: str, base_url: str = SPSC_BASE_URL) -> list[dict]:
    """Parse `advertisement.php` links into structured advertisement entries."""
    items: list[dict] = []
    seen_urls: set[str] = set()

    for m in _LINK_RE.finditer(html_text):
        href = m.group(1).strip()
        if "advertisement/" not in href.lower():
            continue
        text = _clean(m.group(2))
        if not text or text.lower() == "download":
            continue
        pdf_url = _safe_url(base_url, href)
        if pdf_url in seen_urls:
            continue
        seen_urls.add(pdf_url)

        adv_m = _ADV_TITLE_RE.search(text)
        adv_no = f"{int(adv_m.group(1)):02d}/{adv_m.group(2)}" if adv_m else text
        year_full = (
            (2000 + int(adv_m.group(2)) if int(adv_m.group(2)) < 100 else int(adv_m.group(2)))
            if adv_m
            else None
        )

        last_date = None
        status = "closed"
        today_iso = date.today().isoformat()
        if cm := _CLOSING_DT_RE.search(text):
            last_date = _parse_dotted_date(cm.group(1), cm.group(2), cm.group(3))
            status = "open" if (last_date is None or last_date >= today_iso) else "closed"
        elif cl := _CLOSED_ON_RE.search(text):
            last_date = _parse_dotted_date(cl.group(1), cl.group(2), cl.group(3))
            status = "closed"
        elif "closed" not in text.lower() and (year_full is None or year_full >= date.today().year):
            status = "open"

        items.append(
            {
                "adv_no": adv_no,
                "year": year_full,
                "title": text,
                "status": status,
                "last_date": last_date,
                "pdf_url": pdf_url,
            }
        )
    return items


def parse_spsc_results(
    html_text: str,
    result_kind: str,
    base_url: str = SPSC_BASE_URL,
    limit: int | None = 50,
) -> list[dict]:
    """Parse `written_test_results.php` or `interview-results.php` PDF links."""
    prefix = "written-result/" if result_kind == "written" else "interview-results/"
    results: list[dict] = []
    seen: set[str] = set()
    for m in _LINK_RE.finditer(html_text):
        href = m.group(1).strip()
        if prefix not in href.lower():
            continue
        pdf_url = _safe_url(base_url, href)
        if pdf_url in seen:
            continue
        seen.add(pdf_url)
        title = _clean(m.group(2))
        if not title:
            continue
        results.append(
            {
                "result_kind": result_kind,
                "title": title,
                "pdf_url": pdf_url,
            }
        )
        if limit and len(results) >= limit:
            break
    return results
