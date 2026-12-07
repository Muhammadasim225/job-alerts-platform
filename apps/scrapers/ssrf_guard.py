"""SSRF protection: restrict scraper downloads to approved official government/testing domains."""

from __future__ import annotations

import ipaddress
from urllib.parse import urlparse

ALLOWED_DOMAINS = (
    "nts.org.pk",
    "ppsc.gop.pk",
    "fpsc.gov.pk",
    "spsc.gov.pk",
    "bpsc.gob.pk",
    "kppsc.gov.pk",
    "punjabpolice.gov.pk",
    "mod.gov.pk",
    "fia.gov.pk",
    "npftas.pk",
    "njp.gov.pk",
    "aiou.edu.pk",
    "careers.aiou.edu.pk",
)


def is_official_url(url: str) -> bool:
    """Return True only for http(s) URLs on approved official domains (non-private hosts)."""
    try:
        parsed = urlparse(url.strip())
    except Exception:
        return False
    if parsed.scheme.lower() not in ("http", "https"):
        return False
    host = (parsed.hostname or "").lower().rstrip(".")
    if not host:
        return False
    try:
        ip = ipaddress.ip_address(host)
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
            return False
    except ValueError:
        pass
    return any(host == dom or host.endswith(f".{dom}") for dom in ALLOWED_DOMAINS)
