"""HTTP client and PDF downloader for FIA, NPFTAS, and NJP."""

from __future__ import annotations

import hashlib
import logging
import re
import ssl
import urllib.parse
import urllib.request
from pathlib import Path

from ssrf_guard import is_official_url

import config

log = logging.getLogger(__name__)

FIA_CAREERS_URL = "https://fia.gov.pk/careers"
NPFTAS_BASE_URL = "https://npftas.pk/"
NJP_SEARCH_URL = "https://njp.gov.pk/jobs/live?search=FIA"


def _ssl_ctx() -> ssl.SSLContext:
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def clean_official_url(url_or_path: str, base_url: str) -> str:
    joined = urllib.parse.urljoin(base_url, url_or_path.strip())
    parsed = urllib.parse.urlsplit(joined)
    encoded_path = urllib.parse.quote(urllib.parse.unquote(parsed.path), safe="/=")
    clean = urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, encoded_path, parsed.query, parsed.fragment))
    if not is_official_url(clean):
        raise ValueError(f"Blocked non-official URL: {clean}")
    return clean


def fetch_html(url: str, *, base_url: str | None = None, timeout: int = 25) -> str:
    target = clean_official_url(url, base_url) if base_url else url
    if not is_official_url(target):
        raise ValueError(f"Blocked non-official URL: {target}")
    req = urllib.request.Request(target, headers={"User-Agent": config.USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout, context=_ssl_ctx()) as resp:
        return resp.read().decode("utf-8", errors="replace")


def download_fia_pdf(url: str, *, base_url: str = NPFTAS_BASE_URL) -> Path | None:
    """Download one official PDF attachment to `data/raw/attachments/fia/`."""
    try:
        clean_url = clean_official_url(url, base_url)
    except ValueError as exc:
        log.warning("%s", exc)
        return None

    folder = config.ATTACHMENTS_DIR / "fia"
    folder.mkdir(parents=True, exist_ok=True)
    prefix = hashlib.sha1(clean_url.encode("utf-8")).hexdigest()[:8]
    raw_name = Path(urllib.parse.unquote(urllib.parse.urlsplit(clean_url).path)).name or "advert.pdf"
    safe_name = re.sub(r"[^A-Za-z0-9._-]+", "_", raw_name).strip("_")[:100] or "advert.pdf"
    dest = folder / f"{prefix}_{safe_name}"
    if dest.exists() and dest.stat().st_size > 0:
        return dest

    req = urllib.request.Request(clean_url, headers={"User-Agent": config.USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=35, context=_ssl_ctx()) as resp:
            data = resp.read(config.MAX_ATTACHMENT_BYTES + 1)
        if not data or len(data) > config.MAX_ATTACHMENT_BYTES:
            log.warning("FIA/NPFTAS PDF empty or exceeds max size: %s", clean_url)
            return None
        dest.write_bytes(data)
        return dest
    except Exception as exc:
        log.warning("Failed downloading PDF %s: %s", clean_url, exc)
        return None
