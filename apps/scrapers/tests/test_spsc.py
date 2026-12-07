"""Tests for SPSC scraper, parser, normalizer, and Beat schedule."""

from spsc.normalizer import normalize_spsc_advert
from spsc.parser import parse_advertisements, parse_spsc_results

from beat_schedule import BEAT_SCHEDULE


def test_parse_spsc_advertisements():
    html = """
    <a href="advertisement/2026/adv-08-2026.pdf">Advertisement 08/26 &nbsp;Closed on 23.11.26</a>
    <a href="advertisement/2026/adv-08-2026.pdf">Download</a>
    <a href="advertisement/2026/adv-07-2026.pdf">Advertisement 07/26 &nbsp;Closing dt: 14.12.26</a>
    """
    items = parse_advertisements(html, "https://spsc.gov.pk/")
    assert len(items) == 2
    assert items[0]["adv_no"] == "08/26"
    assert items[0]["status"] == "closed"
    assert items[0]["last_date"] == "2026-11-23"
    assert items[1]["adv_no"] == "07/26"
    assert items[1]["status"] == "open"
    assert items[1]["last_date"] == "2026-12-14"


def test_parse_spsc_results():
    html = """
    <a href="written-result/Nov2026/LAW_Officer.pdf">New: Law Officer BPS-17</a>
    <a href="interview-results/Nov2026/Assttprof_psychology.pdf">Assistant Professor Psychology BPS-18</a>
    """
    w = parse_spsc_results(html, "written", "https://spsc.gov.pk/")
    iv = parse_spsc_results(html, "interview", "https://spsc.gov.pk/")
    assert len(w) == 1
    assert w[0]["pdf_url"] == "https://spsc.gov.pk/written-result/Nov2026/LAW_Officer.pdf"
    assert len(iv) == 1
    assert iv[0]["pdf_url"] == "https://spsc.gov.pk/interview-results/Nov2026/Assttprof_psychology.pdf"


def test_normalize_spsc_advert():
    adv = {
        "adv_no": "07/26",
        "title": "Advertisement 07/26 Closing dt: 14.12.26",
        "status": "open",
        "last_date": "2026-12-14",
        "pdf_url": "https://spsc.gov.pk/advertisement/2026/adv-07-2026.pdf",
    }
    rec = normalize_spsc_advert(adv)
    assert rec["source"] == "spsc"
    assert rec["listing_id"] == "spsc-adv-07-26"
    assert rec["last_date"] == "2026-12-14"
    assert rec["provinces"] == ["Sindh"]
    assert rec["apply_url"] == "https://spsc.gov.pk/candidate_portal/"
    assert len(rec["vacancies"]) == 1
    assert len(rec["attachments"]) == 1


def test_beat_schedule_has_spsc():
    assert "spsc-scrape" in BEAT_SCHEDULE
    assert BEAT_SCHEDULE["spsc-scrape"]["task"] == "tasks.scrape_spsc"
