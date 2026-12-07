"""HTTP client for PPSC's ASP.NET WebForms portal (cookieless session URLs + ViewState postbacks)."""

from __future__ import annotations

import html as htmllib
import re
import ssl
import time
import urllib.parse
import urllib.request
from dataclasses import dataclass

import config

PPSC_HOME_URL = "https://www.ppsc.gop.pk/"
_SESSION_SEGMENT_RE = re.compile(r"/\(S\([^)]+\)\)", re.I)
_HIDDEN_INPUT_RE = re.compile(r'<input[^>]+type=["\']hidden["\'][^>]*>', re.I)
_NAME_RE = re.compile(r'name=["\']([^"\']+)["\']', re.I)
_VALUE_RE = re.compile(r'value=["\']([^"\']*)["\']', re.I)


def strip_session_id(url: str) -> str:
    """Remove ASP.NET cookieless session segment `/(S(...))` from a PPSC URL."""
    return _SESSION_SEGMENT_RE.sub("", url)


def extract_hidden_fields(page_html: str) -> dict[str, str]:
    """Extract all hidden form fields (__VIEWSTATE, __EVENTVALIDATION, etc.)."""
    fields: dict[str, str] = {}
    for m in _HIDDEN_INPUT_RE.finditer(page_html):
        tag = m.group(0)
        name_m = _NAME_RE.search(tag)
        if not name_m:
            continue
        val_m = _VALUE_RE.search(tag)
        fields[name_m.group(1)] = htmllib.unescape(val_m.group(1)) if val_m else ""
    return fields


@dataclass
class PpscSession:
    """Thin stateful HTTP session for PPSC's cookieless ASP.NET portal."""

    base_url: str = PPSC_HOME_URL
    timeout: int = 25
    delay: float = config.DOWNLOAD_DELAY

    def __post_init__(self) -> None:
        self._ctx = ssl.create_default_context()
        self._ctx.check_hostname = False
        self._ctx.verify_mode = ssl.CERT_NONE
        self._last_req = 0.0

    def _throttle(self) -> None:
        if self.delay <= 0:
            return
        elapsed = time.monotonic() - self._last_req
        if elapsed < self.delay:
            time.sleep(self.delay - elapsed)
        self._last_req = time.monotonic()

    def fetch(self, url_or_path: str, data: dict[str, str] | None = None) -> tuple[str, str]:
        """GET or POST a PPSC page, returning (final_url, html_text)."""
        self._throttle()
        target = urllib.parse.urljoin(self.base_url, url_or_path)
        headers = {"User-Agent": config.USER_AGENT}
        encoded: bytes | None = None
        if data is not None:
            headers["Content-Type"] = "application/x-www-form-urlencoded"
            encoded = urllib.parse.urlencode(data).encode("utf-8")

        req = urllib.request.Request(target, data=encoded, headers=headers)
        with urllib.request.urlopen(req, timeout=self.timeout, context=self._ctx) as resp:
            final_url = resp.geturl()
            body = resp.read().decode("utf-8", errors="replace")
            return final_url, body

    def init_session(self) -> tuple[str, str]:
        """Hit PPSC homepage to obtain the active `/(S(...))/default.aspx` base URL."""
        final_url, html_text = self.fetch(PPSC_HOME_URL)
        self.base_url = final_url
        return final_url, html_text

    def postback(self, page_url: str, page_html: str, event_target: str, event_arg: str = "") -> tuple[str, str]:
        """Submit an ASP.NET `__doPostBack(event_target, event_arg)` form."""
        fields = extract_hidden_fields(page_html)
        fields["__EVENTTARGET"] = event_target
        fields["__EVENTARGUMENT"] = event_arg
        return self.fetch(page_url, data=fields)
