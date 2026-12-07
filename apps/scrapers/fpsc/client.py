"""HTTP client & RSC JSON payload extractor for FPSC (https://www.fpsc.gov.pk)."""

from __future__ import annotations

import hashlib
import json
import logging
import re
import ssl
import urllib.parse
import urllib.request
from pathlib import Path

from ssrf_guard import is_official_url

import config

log = logging.getLogger(__name__)

FPSC_BASE_URL = "https://www.fpsc.gov.pk"
_PDF_HREF_RE = re.compile(r'href=["\']([^"\']*?/uploads/content/[^"\']+\.pdf)["\']', re.I)


def _ssl_ctx() -> ssl.SSLContext:
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def fetch_html(path_or_url: str, timeout: int = 25) -> str:
    url = urllib.parse.urljoin(FPSC_BASE_URL, path_or_url)
    req = urllib.request.Request(url, headers={"User-Agent": config.USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout, context=_ssl_ctx()) as resp:
        return resp.read().decode("utf-8", errors="replace")


def extract_rsc_json_array(html_text: str, key: str) -> list[dict]:
    """Extract a JSON array embedded in Next.js RSC script payload (e.g. `initialJobs`, `initialResults`)."""
    # RSC payloads escape quotes inside self.__next_f.push([1,"..."])
    for escaped_key, unescape in ((f'\\"{key}\\":', True), (f'"{key}":', False)):
        idx = html_text.find(escaped_key)
        if idx == -1:
            continue
        start = html_text.find("[", idx + len(escaped_key))
        if start == -1:
            continue

        # Walk balanced brackets
        depth = 0
        in_str = False
        esc = False
        end = -1
        for pos in range(start, min(len(html_text), start + 500_000)):
            ch = html_text[pos]
            if esc:
                esc = False
                continue
            if ch == "\\":
                esc = True
                continue
            if ch == '"':
                in_str = not in_str
                continue
            if in_str:
                continue
            if ch == "[":
                depth += 1
            elif ch == "]":
                depth -= 1
                if depth == 0:
                    end = pos + 1
                    break
        if end == -1:
            continue
        raw_slice = html_text[start:end]
        if unescape:
            raw_slice = raw_slice.encode("utf-8").decode("unicode_escape")
        try:
            parsed = json.loads(raw_slice)
            if isinstance(parsed, list):
                return parsed
        except Exception as exc:
            log.debug("Failed to parse RSC array for %s: %s", key, exc)
    return []


def extract_pdf_links(html_text: str) -> list[str]:
    """Fallback extractor for `/uploads/content/*.pdf` links inside HTML or description snippets."""
    urls: list[str] = []
    seen: set[str] = set()
    for m in _PDF_HREF_RE.finditer(html_text):
        full = urllib.parse.urljoin(FPSC_BASE_URL, m.group(1).strip())
        if full not in seen:
            seen.add(full)
            urls.append(full)
    return urls


def download_fpsc_pdf(url: str) -> Path | None:
    """Download an FPSC PDF once to `data/raw/attachments/fpsc/`."""
    if not is_official_url(url):
        log.warning("Blocked non-official FPSC URL: %s", url)
        return None
    folder = config.ATTACHMENTS_DIR / "fpsc"
    folder.mkdir(parents=True, exist_ok=True)
    prefix = hashlib.sha1(url.encode("utf-8")).hexdigest()[:8]
    name = Path(urllib.parse.unquote(urllib.parse.urlparse(url).path)).name or "advert.pdf"
    safe_name = re.sub(r"[^A-Za-z0-9._-]+", "_", name).strip("_")[:100] or "advert.pdf"
    dest = folder / f"{prefix}_{safe_name}"
    if dest.exists() and dest.stat().st_size > 0:
        return dest

    encoded = urllib.parse.quote(url, safe=":/?&=%#+,;@~")
    req = urllib.request.Request(encoded, headers={"User-Agent": config.USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=35, context=_ssl_ctx()) as resp:
            data = resp.read()
        if data:
            dest.write_bytes(data)
            return dest
    except Exception as exc:
        log.warning("Failed to download FPSC PDF %s: %s", url, exc)
    return None
