"""Tests for Ministry of Defence (`mod.gov.pk/Jobs`) scraper, parser, normalizer, and Beat schedule."""

from beat_schedule import BEAT_SCHEDULE
from mod.client import clean_mod_url
from mod.normalizer import normalize_mod_job
from mod.parser import parse_mod_date, parse_mod_jobs
from ssrf_guard import is_official_url


def test_clean_mod_url_encodes_spaces_and_validates_ssrf():
    assert is_official_url("https://www.mod.gov.pk/Jobs")
    assert (
        clean_mod_url("/SiteImage/Jobs/Updated .pdf")
        == "https://www.mod.gov.pk/SiteImage/Jobs/Updated%20.pdf"
    )


def test_parse_mod_date_mm_dd_yyyy():
    assert parse_mod_date("11/25/2026") == "2026-11-25"
    assert parse_mod_date("2/15/2026") == "2026-02-15"


def test_parse_and_normalize_mod_jobs():
    html = """
    <table>
      <tr><th>Sr.no.</th><th>Title</th><th>Start Date</th><th>Last Date</th><th>Download</th></tr>
      <tr>
        <td>1</td>
        <td><a href="/JobDetail/YTdiNDY3MGMtYzNk">Schedule of Interviews for Stenotypist (BPS-14) Balochistan Quota</a></td>
        <td>11/22/2026</td>
        <td>11/25/2026</td>
        <td><a href="/SiteImage/Jobs/Updated .pdf">Download</a></td>
      </tr>
      <tr>
        <td>2</td>
        <td><a href="/JobDetail/NzY1ZmYxN2MtMzUx">Jobs Announcement - EME College Rawalpindi</a></td>
        <td>2/1/2026</td>
        <td>12/30/2026</td>
        <td><a href="/SiteImage/Jobs/EME.pdf">Download</a></td>
      </tr>
    </table>
    """
    rows = parse_mod_jobs(html)
    assert len(rows) == 2
    assert rows[0]["kind"] == "test"
    assert rows[0]["last_date"] == "2026-11-25"
    assert rows[0]["pdf_url"] == "https://www.mod.gov.pk/SiteImage/Jobs/Updated%20.pdf"
    assert rows[1]["kind"] == "job"
    assert rows[1]["start_date"] == "2026-02-01"
    assert rows[1]["last_date"] == "2026-12-30"

    rec0 = normalize_mod_job(rows[0])
    assert rec0["source"] == "mod"
    assert rec0["organization"] == "Ministry of Defence"
    assert rec0["kind"] == "test"
    assert rec0["provinces"] == ["Balochistan"]
    assert rec0["vacancies"][0]["bps_min"] == 14

    rec1 = normalize_mod_job(rows[1])
    assert rec1["department"] == "EME College Rawalpindi (MoD)"
    assert rec1["provinces"] == ["Punjab"]
    assert rec1["cities"] == ["Rawalpindi"]


def test_beat_schedule_has_mod():
    assert "mod-scrape" in BEAT_SCHEDULE
    assert BEAT_SCHEDULE["mod-scrape"]["task"] == "tasks.scrape_mod"
