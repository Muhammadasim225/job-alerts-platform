"""HTTP client and PDF downloader for Ministry of Defence (`https://www.mod.gov.pk`)."""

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

MOD_BASE_URL = "https://www.mod.gov.pk/"


def _ssl_ctx() -> ssl.SSLContext:
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def clean_mod_url(url_or_path: str) -> str:
    """Resolve relative MoD paths and URL-encode spaces (e.g. `Updated .pdf`)."""
    joined = urllib.parse.urljoin(MOD_BASE_URL, url_or_path.strip())
    parsed = urllib.parse.urlsplit(joined)
    encoded_path = urllib.parse.quote(urllib.parse.unquote(parsed.path), safe="/")
    clean = urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, encoded_path, parsed.query, parsed.fragment))
    if not is_official_url(clean):
        raise ValueError(f"Blocked non-official MoD URL: {clean}")
    return clean


def fetch_html(path_or_url: str = "Jobs", timeout: int = 25) -> str:
    url = clean_mod_url(path_or_url)
    req = urllib.request.Request(url, headers={"User-Agent": config.USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout, context=_ssl_ctx()) as resp:
        return resp.read().decode("utf-8", errors="replace")


def download_mod_pdf(url: str) -> Path | None:
    """Download one MoD PDF attachment to `data/raw/attachments/mod/`."""
    try:
        clean_url = clean_mod_url(url)
    except ValueError as exc:
        log.warning("%s", exc)
        return None

    folder = config.ATTACHMENTS_DIR / "mod"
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
            log.warning("MoD PDF empty or exceeds max size: %s", clean_url)
            return None
        dest.write_bytes(data)
        return dest
    except Exception as exc:
        log.warning("Failed downloading MoD PDF %s: %s", clean_url, exc)
        return None
