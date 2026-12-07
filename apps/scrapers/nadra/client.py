"""Isolated Playwright client for NADRA Careers (`https://careers.nadra.gov.pk/JobListing`).

Enforces:
- Single Chromium instance, concurrency 1, strict timeouts, and guaranteed cleanup.
- Resource blocking (images, media, fonts, stylesheets) to fit 768 MB worker budget.
- SSRF allowlist validation on every navigation and PDF download.
- Strict respect for access controls: 403/CAPTCHA/login gates raise NadraBlockedError
  without attempting any bypass.
"""

from __future__ import annotations

import hashlib
import logging
import re
import time
import urllib.parse
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

import config
from ssrf_guard import is_official_url

log = logging.getLogger(__name__)

NADRA_BASE_URL = "https://careers.nadra.gov.pk/"
NADRA_LISTING_PATH = "JobListing"
NAV_TIMEOUT_MS = 25_000
ACTION_TIMEOUT_MS = 15_000
MAX_RETRIES = 2
BLOCKED_RESOURCE_TYPES = frozenset({"image", "media", "font", "stylesheet"})


class NadraBlockedError(RuntimeError):
    """Raised when NADRA returns 403, a bot-management block, or a login/CAPTCHA gate."""


def clean_nadra_url(url_or_path: str) -> str:
    url = urllib.parse.urljoin(NADRA_BASE_URL, url_or_path.strip())
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme.lower() not in ("http", "https") or (parsed.hostname or "").lower() != "careers.nadra.gov.pk":
        raise ValueError(f"Blocked non-official NADRA URL: {url}")
    return url


def _is_blocked_response(status: int | None, html_text: str, final_url: str) -> bool:
    if status in (401, 403, 429):
        return True
    low = (html_text or "").lower()
    if "access denied" in low and "edgesuite.net" in low:
        return True
    if "/home/login" in (final_url or "").lower():
        return True
    if "g-recaptcha" in low or "cf-turnstile" in low:
        return True
    return False


def _extract_csrf_token(html_text: str) -> str | None:
    m = re.search(
        r'name=["\']__RequestVerificationToken["\'][^>]*value=["\']([^"\']+)["\']',
        html_text,
        re.I,
    )
    if m:
        return m.group(1)
    m = re.search(
        r'value=["\']([^"\']+)["\'][^>]*name=["\']__RequestVerificationToken["\']',
        html_text,
        re.I,
    )
    return m.group(1) if m else None


class NadraPlaywrightSession:
    """Managed single-context Playwright session with resource blocking and cleanup."""

    def __init__(self, page, context) -> None:
        self._page = page
        self._context = context
        self._csrf_token: str | None = None

    def open_listing_shell(self, *, status: str = "") -> str:
        target = clean_nadra_url(f"{NADRA_LISTING_PATH}?status={urllib.parse.quote(status)}" if status else NADRA_LISTING_PATH)
        last_exc: Exception | None = None
        for attempt in range(1, MAX_RETRIES + 1):
            try:
                resp = self._page.goto(target, wait_until="domcontentloaded", timeout=NAV_TIMEOUT_MS)
                http_status = resp.status if resp is not None else None
                html_text = self._page.content()
                if _is_blocked_response(http_status, html_text, self._page.url):
                    raise NadraBlockedError(f"NADRA portal blocked or gated access (HTTP {http_status}) at {self._page.url}")
                self._csrf_token = _extract_csrf_token(html_text)
                return html_text
            except NadraBlockedError:
                raise
            except Exception as exc:
                last_exc = exc
                log.warning("NADRA shell load attempt %d/%d failed: %s", attempt, MAX_RETRIES, exc)
                if attempt < MAX_RETRIES:
                    time.sleep(attempt)
        raise RuntimeError(f"Failed to load NADRA listing shell: {last_exc}") from last_exc

    def fetch_jobs_page(self, *, page_no: int, count: int = 25, status: str = "") -> str:
        """Call `/JobListing/GetJobsList` from inside the browser context."""
        url = clean_nadra_url("JobListing/GetJobsList")
        if not self._csrf_token:
            self.open_listing_shell(status=status)

        payload = {
            "page_no": str(page_no),
            "count": str(count),
            "searchText": "",
            "status": status,
        }
        if self._csrf_token:
            payload["__RequestVerificationToken"] = self._csrf_token

        data = self._page.evaluate(
            """async ({ url, payload }) => {
                const body = new URLSearchParams(payload).toString();
                const resp = await fetch(url, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                        "X-Requested-With": "XMLHttpRequest"
                    },
                    body
                });
                const text = await resp.text();
                return { status: resp.status, text };
            }""",
            {"url": url, "payload": payload},
        )
        http_status = data.get("status")
        text = data.get("text") or ""
        if _is_blocked_response(http_status, text, url):
            raise NadraBlockedError(f"NADRA GetJobsList blocked (HTTP {http_status})")
        if http_status and http_status >= 400:
            raise RuntimeError(f"NADRA GetJobsList failed: HTTP {http_status}")

        import json

        parsed = json.loads(text) if text.strip().startswith("{") else {"result": text}
        return parsed.get("result") or ""

    def fetch_detail_html(self, detail_url: str) -> str:
        url = clean_nadra_url(detail_url)
        last_exc: Exception | None = None
        for attempt in range(1, MAX_RETRIES + 1):
            try:
                resp = self._page.goto(url, wait_until="domcontentloaded", timeout=NAV_TIMEOUT_MS)
                http_status = resp.status if resp is not None else None
                html_text = self._page.content()
                if _is_blocked_response(http_status, html_text, self._page.url):
                    raise NadraBlockedError(f"NADRA detail blocked (HTTP {http_status}) at {url}")
                if http_status and http_status >= 400:
                    raise RuntimeError(f"NADRA detail HTTP {http_status} for {url}")
                return html_text
            except NadraBlockedError:
                raise
            except Exception as exc:
                last_exc = exc
                log.warning("NADRA detail attempt %d/%d failed for %s: %s", attempt, MAX_RETRIES, url, exc)
                if attempt < MAX_RETRIES:
                    time.sleep(attempt)
        raise RuntimeError(f"Failed to fetch NADRA detail {url}: {last_exc}") from last_exc

    def download_pdf(self, pdf_url: str) -> Path | None:
        url = clean_nadra_url(pdf_url)
        folder = config.ATTACHMENTS_DIR / "nadra"
        folder.mkdir(parents=True, exist_ok=True)
        digest = hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]
        dest = folder / f"{digest}_nadra_advert.pdf"
        if dest.exists() and dest.stat().st_size > 0:
            return dest
        try:
            resp = self._context.request.get(url, timeout=ACTION_TIMEOUT_MS)
            if resp.status in (401, 403, 429):
                log.warning("NADRA PDF access blocked (HTTP %s): %s", resp.status, url)
                return None
            if resp.status >= 400:
                log.warning("NADRA PDF HTTP %s: %s", resp.status, url)
                return None
            data = resp.body()
            if not data or len(data) > config.MAX_ATTACHMENT_BYTES:
                log.warning("NADRA PDF empty or exceeds limit (%d bytes): %s", len(data) if data else 0, url)
                return None
            dest.write_bytes(data)
            return dest
        except Exception as exc:
            log.warning("Failed downloading NADRA PDF %s: %s", url, exc)
            return None


@contextmanager
def open_nadra_session() -> Iterator[NadraPlaywrightSession]:
    """Launch a single low-memory headless Chromium browser and close all resources cleanly."""
    from playwright.sync_api import sync_playwright

    pw = sync_playwright().start()
    browser = None
    context = None
    page = None
    try:
        browser = pw.chromium.launch(
            headless=True,
            args=[
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu",
                "--disable-extensions",
                "--disable-background-networking",
            ],
        )
        context = browser.new_context(
            user_agent=config.USER_AGENT,
            locale="en-US",
            viewport={"width": 1280, "height": 800},
        )

        def _block_heavy(route):
            if route.request.resource_type in BLOCKED_RESOURCE_TYPES:
                return route.abort()
            return route.continue_()

        context.route("**/*", _block_heavy)
        page = context.new_page()
        page.set_default_navigation_timeout(NAV_TIMEOUT_MS)
        page.set_default_timeout(ACTION_TIMEOUT_MS)
        yield NadraPlaywrightSession(page, context)
    finally:
        for obj, label in ((page, "page"), (context, "context"), (browser, "browser")):
            if obj is not None:
                try:
                    obj.close()
                except Exception as exc:
                    log.debug("Error closing NADRA %s: %s", label, exc)
        try:
            pw.stop()
        except Exception as exc:
            log.debug("Error stopping Playwright: %s", exc)
