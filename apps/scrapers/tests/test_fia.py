"""Tests for FIA multi-portal scraper (`fia.gov.pk/careers`, `npftas.pk`, `njp.gov.pk`)."""

import pytest

from beat_schedule import BEAT_SCHEDULE
from fia.client import clean_official_url
from fia.normalizer import normalize_fia_item
from fia.parser import (
    parse_fia_careers,
    parse_njp_detail,
    parse_njp_search,
    parse_npftas_detail,
    parse_npftas_home,
)
from ssrf_guard import is_official_url


def test_ssrf_allowlist_and_url_encoding():
    assert is_official_url("https://fia.gov.pk/careers")
    assert is_official_url("https://npftas.pk/project-details/MTAwMjE=")
    assert is_official_url("https://njp.gov.pk/jobs/10659")
    assert (
        clean_official_url("/uploads/projects/Advertisement Final.pdf", "https://npftas.pk/")
        == "https://npftas.pk/uploads/projects/Advertisement%20Final.pdf"
    )
    with pytest.raises(ValueError):
        clean_official_url("https://evil.example.com/jobs.pdf", "https://fia.gov.pk/")


def test_parse_fia_careers_empty_and_active():
    empty_html = "<main>Open positions 0 No vacancies at the moment Upcoming positions 0 Nothing announced yet</main>"
    assert parse_fia_careers(empty_html) == []

    active_html = '<main><a href="/files/publications/fia_jobs_2026.pdf">FIA Recruitment 2026</a></main>'
    rows = parse_fia_careers(active_html)
    assert len(rows) == 1
    assert rows[0]["pdf_url"] == "https://fia.gov.pk/files/publications/fia_jobs_2026.pdf"


def test_parse_and_normalize_npftas():
    home_html = """
    <a href="https://npftas.pk/uploads/projects/FIA_2026.pdf">Download Advertisement</a>
    <a href="https://npftas.pk/project-details/MTAwMjE=">Details</a>
    """
    stubs = parse_npftas_home(home_html)
    assert len(stubs) == 1
    assert stubs[0]["project_id"] == "MTAwMjE="
    assert stubs[0]["pdf_url"] == "https://npftas.pk/uploads/projects/FIA_2026.pdf"

    detail_html = """
    National Police Foundation Login Sign Up
    Federal Investigation Agency (FIA) Recruitment 2026
    Sub Inspector (BS-14) Age: 18-Min – 25-Max Fee: 2000/-
    Constable (BS-05) Age: 18-Min – 25-Max Fee: 2000/-
    Subscribe
    """
    item = parse_npftas_detail(detail_html, stubs[0])
    assert len(item["posts"]) == 2
    assert item["posts"][0]["bps"] == [14]
    assert item["posts"][0]["fee_pkr"] == 2000

    rec = normalize_fia_item(item)
    assert rec["source"] == "fia"
    assert rec["organization"] == "Federal Investigation Agency"
    assert len(rec["vacancies"]) == 2


def test_parse_njp_filters_only_fia():
    search_html = '<a href="https://njp.gov.pk/jobs/10659">Assistant</a>'
    stubs = parse_njp_search(search_html)
    assert len(stubs) == 1

    non_fia_html = "<div>About Employer Workers Welfare Fund National Jobs Portal</div>"
    assert parse_njp_detail(non_fia_html, stubs[0]) is None

    fia_html = """
    <div>Grade BPS-15 Vacancies 5 Qualification Bachelor degree Place of Posting Islamabad
    Minimum Age Limit Min: 18 Age Limit Max: 30 Experience 2 Years
    Posted: 23 Nov 2026 Application Deadline 25 Dec 2026
    About Employer Federal Investigation Agency National Jobs Portal</div>
    """
    item = parse_njp_detail(fia_html, stubs[0])
    assert item is not None
    assert item["last_date"] == "2026-12-25"
    assert item["total_posts"] == 5

    rec = normalize_fia_item(item)
    assert rec["source"] == "fia"
    assert rec["organization"] == "Federal Investigation Agency"
    assert rec["vacancies"][0]["bps_min"] == 15


def test_beat_schedule_has_fia():
    assert "fia-scrape" in BEAT_SCHEDULE
    assert BEAT_SCHEDULE["fia-scrape"]["task"] == "tasks.scrape_fia"
