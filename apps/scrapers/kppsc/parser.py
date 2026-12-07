"""HTML parsers for KPPSC `/advertisement`, `/schedule/`, `/testresults`, and `/interview/`."""

from __future__ import annotations

import html as htmllib
import re
from urllib.parse import quote, urljoin

from kppsc.client import KPPSC_BASE_URL
from nts.normalizer import parse_date

_SCRIPT_STYLE_RE = re.compile(r"<(script|style).*?</\1>", re.I | re.S)
_TAG_RE = re.compile(r"<[^>]+>")
_LINK_RE = re.compile(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', re.I | re.S)
_ADV_NO_RE = re.compile(r"Advertisement\s*No\s*:\s*(\d{1,2}/\d{4})", re.I)
_BY_DATE_RE = re.compile(r"(?:by|Last\s+Date[^:]*:)\s*(\d{1,2}[-./]\d{1,2}[-./]20\d{2})", re.I)
_FEE_RE = re.compile(r"Rs\.?\s*(\d{2,5})", re.I)
_SERIAL_RE = re.compile(r"^Serial\s+No:\s*(\d+)$", re.I)


def _clean_text(raw: str) -> str:
    return " ".join(htmllib.unescape(_TAG_RE.sub(" ", raw)).split())


def _safe_url(base_url: str, href: str) -> str:
    return quote(urljoin(base_url, href.strip()), safe=":/?&=%#+,;@~")


def parse_kppsc_advertisement(html_text: str, base_url: str = KPPSC_BASE_URL) -> dict:
    """Parse all `Serial No: N` posts and metadata from `https://www.kppsc.gov.pk/advertisement`."""
    # Find matching advertisement PDF URL
    adv_pdf_url: str | None = None
    for m in _LINK_RE.finditer(html_text):
        href = m.group(1).strip()
        if "adarchive/files/advertisement" in href.lower() and href.lower().endswith(".pdf"):
            adv_pdf_url = _safe_url(base_url, href)
            break

    stripped = _SCRIPT_STYLE_RE.sub("", html_text)
    lines = [" ".join(l.split()) for l in htmllib.unescape(_TAG_RE.sub("\n", stripped)).splitlines()]
    lines = [l for l in lines if l]
    full_text = "\n".join(lines)

    adv_no = None
    if m := _ADV_NO_RE.search(full_text):
        adv_no = m.group(1)

    last_date = None
    if m := _BY_DATE_RE.search(full_text):
        last_date = parse_date(m.group(1).replace(".", "-"))

    fee_pkr = None
    if m := _FEE_RE.search(full_text):
        fee_pkr = int(m.group(1))

    posts: list[dict] = []
    # Split into blocks starting at `Serial No: N`
    serial_indices = [i for i, l in enumerate(lines) if _SERIAL_RE.match(l)]
    for idx, start_i in enumerate(serial_indices):
        end_i = serial_indices[idx + 1] if idx + 1 < len(serial_indices) else len(lines)
        block = lines[start_i:end_i]
        sr_m = _SERIAL_RE.match(block[0])
        serial_no = int(sr_m.group(1)) if sr_m else (idx + 1)
        post_name = block[1] if len(block) > 1 else ""

        fields: dict[str, str] = {}
        current_key: str | None = None
        label_keys = {
            "qualification:": "qualification",
            "minimum age:": "age_min",
            "maximum age:": "age_max",
            "gender:": "gender",
            "bps:": "bps",
            "department:": "department",
            "vacancy:": "vacancy",
            "allocation:": "allocation",
        }
        for line in block[2:]:
            low = line.lower()
            if low in label_keys:
                current_key = label_keys[low]
                if current_key == "allocation":
                    break
                continue
            if current_key and current_key != "allocation":
                prev = fields.get(current_key, "")
                fields[current_key] = f"{prev} {line}".strip() if prev else line

        if not post_name or post_name.lower().startswith("qualification"):
            continue

        def _int_or_none(v: str | None) -> int | None:
            if not v:
                return None
            im = re.search(r"\d+", v)
            return int(im.group(0)) if im else None

        posts.append(
            {
                "serial_no": serial_no,
                "post_name": post_name,
                "qualification": fields.get("qualification"),
                "age_min": _int_or_none(fields.get("age_min")),
                "age_max": _int_or_none(fields.get("age_max")),
                "gender_raw": fields.get("gender"),
                "bps": _int_or_none(fields.get("bps")),
                "department": fields.get("department"),
                "total_posts": _int_or_none(fields.get("vacancy")),
            }
        )

    return {
        "adv_no": adv_no,
        "last_date": last_date,
        "fee_pkr": fee_pkr,
        "adv_pdf_url": adv_pdf_url,
        "posts": posts,
    }


def parse_kppsc_links(
    html_text: str,
    url_fragment: str,
    base_url: str = KPPSC_BASE_URL,
    limit: int = 50,
) -> list[dict]:
    """Extract titled links matching `url_fragment` (e.g. `schedule/files/`, `interview_details/`, `downloads/files/`)."""
    items: list[dict] = []
    seen: set[str] = set()
    for m in _LINK_RE.finditer(html_text):
        href = m.group(1).strip()
        if url_fragment.lower() not in href.lower():
            continue
        full_url = _safe_url(base_url, href)
        if full_url in seen:
            continue
        seen.add(full_url)
        title = _clean_text(m.group(2))
        if not title:
            continue
        items.append({"title": title, "url": full_url})
        if len(items) >= limit:
            break
    return items
