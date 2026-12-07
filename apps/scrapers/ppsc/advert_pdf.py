"""Download and extract structured syllabus/post details from PPSC Advertisement PDFs (`Adds/Advt No-*.pdf`)."""

from __future__ import annotations

import hashlib
import logging
import re
import ssl
import urllib.parse
import urllib.request
from pathlib import Path

import pdfplumber

import config
from ssrf_guard import is_official_url

log = logging.getLogger(__name__)

_PDF_CASE_RE = re.compile(r"^0*(\d+)-R?([A-Z]+)/(20\d{2})$", re.I)
_SYLLABUS_SPLIT_RE = re.compile(
    r"(?:syllabus\s*(?:is\s+as\s+under|is|:)|comprising\s+questions\s+relating\s+to(?:\s+syllabus)?)\s*[:\-–]*",
    re.I,
)
_PCT_RE = re.compile(r'["“]?([^"”\n()]{3,80}?)["”]?\s*\((\d{1,3})\s*%\)')


def canonical_case_no(raw: str) -> str | None:
    """Convert PDF case format (`06-RK/2026`, `12-RH/2026`) to portal case format (`6K2026`, `12H2026`)."""
    m = _PDF_CASE_RE.match(raw.strip())
    if not m:
        return None
    return f"{int(m.group(1))}{m.group(2).upper()}{m.group(3)}"


def download_ppsc_pdf(url: str, ad_no: str) -> Path | None:
    """Download an Advertisement PDF once to `data/raw/attachments/ppsc/<hash>_<name>.pdf`."""
    if not is_official_url(url):
        log.warning("Blocked non-official PPSC URL: %s", url)
        return None
    folder = config.ATTACHMENTS_DIR / "ppsc"
    folder.mkdir(parents=True, exist_ok=True)
    prefix = hashlib.sha1(url.encode("utf-8")).hexdigest()[:8]
    safe_ad = re.sub(r"[^A-Za-z0-9._-]+", "_", ad_no).strip("_") or "advt"
    dest = folder / f"{prefix}_advt_{safe_ad}.pdf"
    if dest.exists() and dest.stat().st_size > 0:
        return dest

    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    encoded_url = urllib.parse.quote(url, safe=":/?&=%#+,;@~")
    req = urllib.request.Request(encoded_url, headers={"User-Agent": config.USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=30, context=ctx) as resp:
            data = resp.read()
        if data:
            dest.write_bytes(data)
            return dest
    except Exception as exc:
        log.warning("Failed to download PPSC advert PDF %s: %s", url, exc)
    return None


def parse_syllabus_text(syl_text: str) -> list[dict]:
    """Extract `[{'subject': ..., 'weight_percent': ...}]` from a PPSC syllabus column string."""
    if not syl_text:
        return []
    tail = syl_text
    parts = _SYLLABUS_SPLIT_RE.split(syl_text, maxsplit=1)
    if len(parts) == 2:
        tail = parts[1]

    items: list[dict] = []
    seen: set[str] = set()
    for raw_subj, raw_pct in _PCT_RE.findall(tail):
        pct = int(raw_pct)
        subj = " ".join(raw_subj.strip(" .:-–,;").split())
        if not subj or not (1 <= pct <= 100):
            continue
        key = f"{subj.lower()}:{pct}"
        if key not in seen:
            seen.add(key)
            items.append({"subject": subj, "weight_percent": pct})
    return items


def extract_cases_from_advert_pdf(pdf_path: Path) -> dict[str, dict]:
    """Parse a PPSC Advertisement PDF and return `{canonical_case_no: {'syllabus': [...], 'syllabus_text': ...}}`."""
    extracted: dict[str, dict] = {}
    with pdfplumber.open(str(pdf_path)) as pdf:
        for page in pdf.pages:
            words = page.extract_words()
            anchors: list[tuple[float, str]] = []
            for w in words:
                if w["x0"] < 150:
                    c = canonical_case_no(w["text"])
                    if c:
                        anchors.append((w["top"], c))
            anchors.sort(key=lambda x: x[0])

            # Detect Syllabus column x0 from page header, fallback to ~78% of page width
            syl_headers = [w["x0"] for w in words if "SYLLAB" in w["text"].upper() and w["x0"] > page.width * 0.65]
            syl_x_min = (min(syl_headers) - 6) if syl_headers else page.width * 0.78
            for i, (y_start, case_no) in enumerate(anchors):
                y_end = anchors[i + 1][0] - 5 if i + 1 < len(anchors) else page.height
                syl_words = [
                    w for w in words
                    if w["x0"] >= syl_x_min and (y_start - 15) <= w["top"] < y_end
                ]
                syl_words.sort(key=lambda w: (round(w["top"], 1), w["x0"]))
                syl_text = " ".join(w["text"] for w in syl_words)
                extracted[case_no] = {
                    "syllabus": parse_syllabus_text(syl_text),
                    "syllabus_text": syl_text,
                }
    return extracted
