"""Tests for Punjab Police scraper, parser, normalizer, and Beat schedule."""

from punjab_police.client import clean_pp_url
from punjab_police.normalizer import normalize_punjab_police_job
from punjab_police.parser import parse_punjab_police_jobs

from beat_schedule import BEAT_SCHEDULE


def test_clean_pp_url():
    assert (
        clean_pp_url("/index.php/index.php/system/files/Advertisement_7.pdf")
        == "https://punjabpolice.gov.pk/index.php/system/files/Advertisement_7.pdf"
    )


def test_parse_and_normalize_punjab_police_jobs():
    html = """
    <table>
      <tr><th>Description</th><th>Application last date</th><th>Advertisement</th><th>View Details</th></tr>
      <tr>
        <td>Advertisement for Recruitment of Intelligence Operator (BS-07) for Special Branch, Punjab</td>
        <td>Dec 20, 2026</td>
        <td><a href="/index.php/index.php/system/files/Advertisement_7.pdf">Download</a></td>
        <td><a href="/index.php/node/28083">Click Here to View</a></td>
      </tr>
    </table>
    """
    rows = parse_punjab_police_jobs(html)
    assert len(rows) == 1
    assert rows[0]["node_id"] == "28083"
    assert rows[0]["last_date"] == "2026-12-20"
    assert rows[0]["pdf_url"] == "https://punjabpolice.gov.pk/index.php/system/files/Advertisement_7.pdf"

    rec = normalize_punjab_police_job(rows[0])
    assert rec["source"] == "punjab_police"
    assert rec["listing_id"] == "punjab-police-28083"
    assert rec["provinces"] == ["Punjab"]
    assert rec["cities"] == ["Lahore"]
    assert rec["vacancies"][0]["bps_min"] == 7
    assert rec["vacancies"][0]["field"] == "security"


def test_normalize_punjab_police_with_pdf_text():
    row = {
        "node_id": "28115",
        "description": "Advertisement for Internal Recruitment for the Post of Chief Operating Officer, Punjab Safe Cities Authority (PSCA)",
        "last_date": "2026-11-26",
        "status": "closed",
        "pdf_url": "https://punjabpolice.gov.pk/system/files?file=PSCA_COO.pdf",
        "detail_url": "https://punjabpolice.gov.pk/node/28115",
    }
    pdf_text = (
        "Punjab Safe Cities Authority (PSCA), Lahore invites applications.\n"
        "Masters (at least 2nd division) from a recognized university in Engineering / Computer Sciences.\n"
        "Minimum of fifteen (15) years of experience in Police administration.\n"
        "Age Limit: 36-55 Years\n"
    )
    rec = normalize_punjab_police_job(row, pdf_text=pdf_text)
    assert rec["status"] == "closed"
    assert rec["department"] == "Punjab Safe Cities Authority (PSCA)"
    assert rec["vacancies"][0]["age_min"] == 36
    assert rec["vacancies"][0]["age_max"] == 55
    assert rec["vacancies"][0]["experience_years_min"] == 15
    assert "Masters" in rec["vacancies"][0]["qualification"]
    assert rec["vacancies"][0]["extracted_from"] == "pdf_text"


def test_beat_schedule_has_punjab_police():
    assert "punjab-police-scrape" in BEAT_SCHEDULE
    assert BEAT_SCHEDULE["punjab-police-scrape"]["task"] == "tasks.scrape_punjab_police"
