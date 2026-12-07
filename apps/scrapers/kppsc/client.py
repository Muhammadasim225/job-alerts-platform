"""HTTP client and PDF downloader for KPPSC (https://www.kppsc.gov.pk)."""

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

KPPSC_BASE_URL = "https://www.kppsc.gov.pk/"


def _ssl_ctx() -> ssl.SSLContext:
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def fetch_html(path_or_url: str, timeout: int = 25) -> str:
    url = urllib.parse.urljoin(KPPSC_BASE_URL, path_or_url)
    req = urllib.request.Request(url, headers={"User-Agent": config.USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout, context=_ssl_ctx()) as resp:
        return resp.read().decode("utf-8", errors="replace")


def download_kppsc_pdf(url: str) -> Path | None:
    """Download a KPPSC Advertisement PDF once to `data/raw/attachments/kppsc/`."""
    if not is_official_url(url):
        log.warning("Blocked non-official KPPSC URL: %s", url)
        return None
    folder = config.ATTACHMENTS_DIR / "kppsc"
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
        log.warning("Failed to download KPPSC PDF %s: %s", url, exc)
    return None
