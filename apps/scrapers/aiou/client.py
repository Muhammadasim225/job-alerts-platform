"""HTTP client and attachment downloader for AIOU official sources."""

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

AIOU_BASE_URL = "https://www.aiou.edu.pk/"
AIOU_CAREERS_URL = "https://careers.aiou.edu.pk/"
MAX_AIOU_ATTACHMENT_BYTES = min(config.MAX_ATTACHMENT_BYTES, 15 * 1024 * 1024)


def _ssl_ctx() -> ssl.SSLContext:
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def clean_aiou_url(url_or_path: str, *, base_url: str = AIOU_BASE_URL) -> str:
    """Resolve relative AIOU paths, URL-encode spaces, and enforce SSRF allowlist."""
    joined = urllib.parse.urljoin(base_url, url_or_path.strip())
    parsed = urllib.parse.urlsplit(joined)
    encoded_path = urllib.parse.quote(urllib.parse.unquote(parsed.path), safe="/")
    clean = urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, encoded_path, parsed.query, parsed.fragment))
    if not is_official_url(clean):
        raise ValueError(f"Blocked non-official AIOU URL: {clean}")
    return clean


def fetch_html(url_or_path: str, *, base_url: str = AIOU_BASE_URL, timeout: int = 25) -> str:
    """Fetch an official AIOU HTML page over plain HTTP."""
    url = clean_aiou_url(url_or_path, base_url=base_url)
    req = urllib.request.Request(url, headers={"User-Agent": config.USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout, context=_ssl_ctx()) as resp:
        return resp.read().decode("utf-8", errors="replace")


def fetch_portal_listing_html(timeout: int = 25) -> str:
    return fetch_html("JobListing", base_url=AIOU_CAREERS_URL, timeout=timeout)


def fetch_portal_detail_html(detail_url_or_id: str | int, timeout: int = 25) -> str:
    target = (
        f"PublicJobDetails/{detail_url_or_id}"
        if isinstance(detail_url_or_id, int) or str(detail_url_or_id).isdigit()
        else str(detail_url_or_id)
    )
    return fetch_html(target, base_url=AIOU_CAREERS_URL, timeout=timeout)


def fetch_noticeboard_html(timeout: int = 25) -> str:
    return fetch_html("jobs", base_url=AIOU_BASE_URL, timeout=timeout)


def download_aiou_attachment(url: str) -> Path | None:
    """Download one AIOU `/sites/default/files/` attachment to `data/raw/attachments/aiou/`."""
    try:
        clean_url = clean_aiou_url(url, base_url=AIOU_BASE_URL)
    except ValueError as exc:
        log.warning("%s", exc)
        return None

    folder = config.ATTACHMENTS_DIR / "aiou"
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
            data = resp.read(MAX_AIOU_ATTACHMENT_BYTES + 1)
        if not data or len(data) > MAX_AIOU_ATTACHMENT_BYTES:
            log.warning("AIOU attachment empty or exceeds max size: %s", clean_url)
            return None
        dest.write_bytes(data)
        return dest
    except Exception as exc:
        log.warning("Failed downloading AIOU attachment %s: %s", clean_url, exc)
        return None
