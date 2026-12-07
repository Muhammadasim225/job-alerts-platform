"""Unit, integration, security, and failure-handling tests for the NADRA Playwright scraper."""

from __future__ import annotations

from pathlib import Path
from types import SimpleNamespace

import pytest

from beat_schedule import BEAT_SCHEDULE
from nadra.client import NadraBlockedError, NadraPlaywrightSession, clean_nadra_url
from nadra.normalizer import map_nadra_locations, normalize_nadra_job, stable_nadra_listing_id
from nadra.parser import parse_nadra_cards, parse_nadra_detail
from nadra.pipeline import crawl_nadra, run_nadra_pipeline
from ssrf_guard import is_official_url

CARDS_HTML = """
<div class="cards">
  <h4><a href="/JobListing/JobDetail?VacancyId=CfDJ8NgrToken1">Director (Public Information Officer) (Contractual)</a></h4>
  <div>Location: Islamabad-Hq</div>
  <div>Age Limit: 55 Years</div>
  <div>Qualification: Bachelors (16 Years Education)</div>
  <div>Open Date: 27-Nov-2026</div>
  <div>Last Date: 20-Dec-2026</div>
</div>
<div class="cards">
  <h4><a href="/JobListing/JobDetail?VacancyId=CfDJ8NgrToken2">Junior Executive (Data Entry Operator) - Karachi Region (Contractual)</a></h4>
  <div>Location: Kotri | Executive Clifton | Mirpur Khas | Awami Markaz Shahra-E-Faisal</div>
  <div>Age Limit: 25 Years</div>
  <div>Qualification: Intermediate / Matric</div>
  <div>Open Date: 22-Nov-2026</div>
  <div>Last Date: 25-Dec-2026</div>
</div>
"""

DETAIL_SINGLE_HTML = """
<html><body>
  <h2>Director (Public Information Officer) (Contractual)</h2>
  <div>Job Location: Islamabad-Hq</div>
  <div>Age Limit: 55 Years</div>
  <div>Apply Before: 20-Dec-2026</div>
  <div>Salary Range: PKR 481,875 – 1,119,375</div>
  <div>Professional Experience: Minimum 10 years of relevant experience in public relations.</div>
  <div>Educational Background: Bachelors (16 Years Education) in Mass Communication</div>
  <a href="/Lookup/DownloadPdf?Id=101">Job Advertisement</a>
</body></html>
"""

DETAIL_MULTI_HTML = """
<html><body>
  <h2>Junior Executive (Data Entry Operator) - Karachi Region (Contractual)</h2>
  <div>Location: Kotri | Executive Clifton | Mirpur Khas | Awami Markaz Shahra-E-Faisal</div>
  <div>Apply Before: 25-Dec-2026</div>
  <div>Residents from respective District as per CNIC/Domicile</div>
  <table>
    <tr><th>Post &amp; Age</th><th>Qualification &amp; Experience</th><th>District</th><th>Job Location</th></tr>
    <tr>
      <td>Junior Executive - Age 25 Years</td>
      <td>Intermediate / Matric</td>
      <td>Karachi South</td>
      <td>Executive Clifton</td>
    </tr>
    <tr>
      <td>Naib Qasid - Age 40 Years</td>
      <td>Middle</td>
      <td>Jamshoro</td>
      <td>Kotri</td>
    </tr>
  </table>
  <a href="/Lookup/DownloadPdf?Id=202">Job Advertisement</a>
</body></html>
"""


def test_ssrf_and_url_validation():
    # careers.nadra.gov.pk is intentionally NOT in server-side ssrf_guard ALLOWED_DOMAINS (desktop-sync only)
    assert not is_official_url("https://careers.nadra.gov.pk/JobListing")
    with pytest.raises(ValueError):
        clean_nadra_url("https://evil.example.com/JobDetail")
    with pytest.raises(ValueError):
        clean_nadra_url("http://127.0.0.1:8000/JobDetail")
    with pytest.raises(ValueError):
        clean_nadra_url("http://169.254.169.254/latest/meta-data/")


def test_parse_cards_and_stable_listing_id():
    cards = parse_nadra_cards(CARDS_HTML)
    assert len(cards) == 2
    assert cards[0]["title"] == "Director (Public Information Officer) (Contractual)"
    assert cards[0]["open_date"] == "2026-11-27"
    assert cards[0]["last_date"] == "2026-12-20"
    assert cards[0]["age_max"] == 55

    id1 = stable_nadra_listing_id(cards[0]["title"], cards[0]["open_date"], cards[0]["last_date"], cards[0]["location_raw"])
    id2 = stable_nadra_listing_id(cards[0]["title"], cards[0]["open_date"], cards[0]["last_date"], cards[0]["location_raw"])
    assert id1 == id2 and id1.startswith("nadra-")


def test_location_mapping():
    assert map_nadra_locations("Islamabad-Hq") == (["Islamabad"], ["Islamabad"])
    provs, cities = map_nadra_locations("Ntl")
    assert set(provs) == {"Islamabad", "Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan"}
    assert cities == ["Islamabad"]
    assert map_nadra_locations("Chaghi") == (["Balochistan"], ["Chaghi"])
    provs_s, cities_s = map_nadra_locations("Kotri | Executive Clifton | Mirpur Khas | Awami Markaz Shahra-E-Faisal")
    assert provs_s == ["Sindh"]
    assert "Karachi" in cities_s and "Kotri" in cities_s and "Mirpur Khas" in cities_s


def test_parse_detail_single_and_multi_post_table():
    d1 = parse_nadra_detail(DETAIL_SINGLE_HTML)
    assert d1["last_date"] == "2026-12-20"
    assert d1["salary_raw"].startswith("PKR 481,875")
    assert d1["pdf_urls"] == ["https://careers.nadra.gov.pk/Lookup/DownloadPdf?Id=101"]

    d2 = parse_nadra_detail(DETAIL_MULTI_HTML)
    assert len(d2["table_posts"]) == 2
    assert d2["table_posts"][0]["post_name"] == "Junior Executive"
    assert d2["table_posts"][0]["age_max"] == 25
    assert d2["table_posts"][1]["post_name"] == "Naib Qasid"

    cards = parse_nadra_cards(CARDS_HTML)
    rec = normalize_nadra_job(cards[1], d2, local_pdf_paths=["raw/attachments/nadra/sample.pdf"])
    assert rec["source"] == "nadra"
    assert rec["organization"] == "NADRA"
    assert len(rec["vacancies"]) == 2
    assert rec["attachments"][0]["path"] == "raw/attachments/nadra/sample.pdf"


def test_blocked_akamai_403_raises_without_bypass():
    class _BlockedPage:
        url = "https://careers.nadra.gov.pk/JobListing"

        def goto(self, *_a, **_kw):
            return SimpleNamespace(status=403)

        def content(self):
            return "<HTML><TITLE>Access Denied</TITLE><P>errors.edgesuite.net</P></HTML>"

    sess = NadraPlaywrightSession(_BlockedPage(), SimpleNamespace())
    with pytest.raises(NadraBlockedError):
        sess.open_listing_shell()


def test_blocked_login_or_captcha_raises_without_bypass():
    class _LoginPage:
        url = "https://careers.nadra.gov.pk/Home/Login"

        def goto(self, *_a, **_kw):
            return SimpleNamespace(status=200)

        def content(self):
            return "<html><body>Sign in with PAKID <div class='g-recaptcha'></div></body></html>"

    sess = NadraPlaywrightSession(_LoginPage(), SimpleNamespace())
    with pytest.raises(NadraBlockedError):
        sess.open_listing_shell()


def test_pipeline_integration_with_mocked_session_and_dedup(monkeypatch, tmp_path):
    class _FakeSession:
        def open_listing_shell(self, *, status=""):
            return "<input name='__RequestVerificationToken' value='tok' />"

        def fetch_jobs_page(self, *, page_no, count=25, status=""):
            return CARDS_HTML if page_no == 0 else ""

        def fetch_detail_html(self, detail_url):
            return DETAIL_SINGLE_HTML if "Token1" in detail_url else DETAIL_MULTI_HTML

        def download_pdf(self, pdf_url):
            p = tmp_path / "advert.pdf"
            p.write_bytes(b"%PDF-1.4 mock")
            return p

    seen: set[str] = set()
    stored: list[dict] = []

    monkeypatch.setattr("nadra.pipeline.should_process", lambda k, _fp, force=False: force or k not in seen)
    monkeypatch.setattr("nadra.pipeline.mark_done", lambda k, _fp: seen.add(k))
    monkeypatch.setattr("nadra.pipeline.save_normalized", lambda _rec: None)
    monkeypatch.setattr("nadra.pipeline.store_record", lambda rec: stored.append(rec) or {"listing_db_id": len(stored)})

    res1 = run_nadra_pipeline(session=_FakeSession())
    assert res1["rows_total"] == 2
    assert res1["records_normalized"] == 2
    assert res1["records_stored"] == 2
    assert res1["errors"] == []

    # Second run skips unchanged listings cleanly
    res2 = run_nadra_pipeline(session=_FakeSession())
    assert res2["skipped_unchanged"] == 2
    assert res2["records_stored"] == 0


def test_beat_schedule_excludes_akamai_walled_nadra():
    assert "nadra-scrape" not in BEAT_SCHEDULE


def test_scrape_nadra_task_handles_blocked_without_retry(monkeypatch):
    import tasks

    monkeypatch.setattr(tasks.dedup, "get_redis", lambda: SimpleNamespace(lock=lambda *_a, **_kw: SimpleNamespace(acquire=lambda: True, release=lambda: None)))
    monkeypatch.setattr(tasks, "ping", lambda *_a, **_kw: None)

    def _raise_blocked(**_kw):
        raise NadraBlockedError("HTTP 403 Akamai")

    import nadra.pipeline as np_mod

    monkeypatch.setattr(np_mod, "run_nadra_pipeline", _raise_blocked)
    out = tasks.scrape_nadra.run()
    assert out["blocked"] is True
    assert "403" in out["error"]
