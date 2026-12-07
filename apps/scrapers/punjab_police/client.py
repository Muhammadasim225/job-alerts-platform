"""HTTP client and PDF downloader for Punjab Police (https://punjabpolice.gov.pk)."""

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

PP_BASE_URL = "https://punjabpolice.gov.pk/"
_DUP_INDEX_RE = re.compile(r"(/index\.php)+", re.I)


def _ssl_ctx() -> ssl.SSLContext:
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def clean_pp_url(url_or_path: str) -> str:
    """Normalize Drupal duplicate `/index.php/index.php/` paths."""
    cleaned = _DUP_INDEX_RE.sub("/index.php", url_or_path.strip())
    return urllib.parse.urljoin(PP_BASE_URL, cleaned)


def fetch_html(path_or_url: str, timeout: int = 25) -> str:
    url = clean_pp_url(path_or_url)
    req = urllib.request.Request(url, headers={"User-Agent": config.USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout, context=_ssl_ctx()) as resp:
        return resp.read().decode("utf-8", errors="replace")


def download_pp_pdf(url: str) -> Path | None:
    """Download a Punjab Police advertisement PDF once to `data/raw/attachments/punjab_police/`."""
    if not is_official_url(url):
        log.warning("Blocked non-official Punjab Police URL: %s", url)
        return None
    folder = config.ATTACHMENTS_DIR / "punjab_police"
    folder.mkdir(parents=True, exist_ok=True)
    prefix = hashlib.sha1(url.encode("utf-8")).hexdigest()[:8]
    parsed = urllib.parse.urlparse(url)
    qs_file = urllib.parse.parse_qs(parsed.query).get("file", [""])[0]
    raw_name = Path(urllib.parse.unquote(qs_file or parsed.path)).name or "advert.pdf"
    safe_name = re.sub(r"[^A-Za-z0-9._-]+", "_", raw_name).strip("_")[:100] or "advert.pdf"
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
        log.warning("Failed to download Punjab Police PDF %s: %s", url, exc)
    return None
