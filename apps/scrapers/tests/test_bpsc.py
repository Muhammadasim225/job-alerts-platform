"""Tests for BPSC scraper, parser, normalizer, and Beat schedule."""

from beat_schedule import BEAT_SCHEDULE
from bpsc.normalizer import extract_deadline_from_pdf_text, normalize_bpsc_job
from bpsc.parser import parse_bpsc_jobs, parse_bpsc_table


def test_parse_bpsc_jobs_filters_non_job_notices():
    html = """
    <table>
      <tr><th>Title</th><th>Download</th></tr>
      <tr><td>Addendum Dated 20-11-2026.</td><td><a href="https://www.bpsc.gob.pk/uploads/Jobs/1795170222.jpeg">Download</a></td></tr>
      <tr><td>Addendum Dated 02-11-2026. Last date for submission of online application has been extended up to 17 November 2026.</td><td><a href="https://www.bpsc.gob.pk/uploads/Jobs/1793613551.jpeg">Download</a></td></tr>
      <tr><td>Advertisement no 09-2026</td><td><a href="https://www.bpsc.gob.pk/uploads/Jobs/1791632671.pdf">Download</a></td></tr>
      <tr><td>Public Notice regarding website maintainance (25-09-2026)</td><td><a href="https://www.bpsc.gob.pk/uploads/Jobs/1790331825.pdf">Download</a></td></tr>
      <tr><td>Press Release regarding withdrawal of the posts of AP (Emergency) B-18</td><td><a href="https://www.bpsc.gob.pk/uploads/Jobs/1790334104.pdf">Download</a></td></tr>
    </table>
    """
    jobs = parse_bpsc_jobs(html)
    assert len(jobs) == 3
    assert jobs[0]["announce_date"] == "2026-11-20"
    assert jobs[1]["last_date"] == "2026-11-17"
    assert jobs[1]["status"] == "closed"
    assert jobs[2]["adv_no"] == "09/2026"


def test_parse_bpsc_results_table():
    html = """
    <table>
      <tr><th>Title</th><th>Download</th></tr>
      <tr><td>Press Release Dated 30-11-2026. Patwari (B-09) Naseirabad Division.</td><td><a href="https://www.bpsc.gob.pk/uploads/Result/1796039166.pdf">Download</a></td></tr>
    </table>
    """
    rows = parse_bpsc_table(html)
    assert len(rows) == 1
    assert rows[0]["date"] == "2026-11-30"
    assert rows[0]["file_url"] == "https://www.bpsc.gob.pk/uploads/Result/1796039166.pdf"


def test_normalize_bpsc_job_and_pdf_deadline():
    assert (
        extract_deadline_from_pdf_text("Closing date for receipt of applications is 15 December, 2026.")
        == "2026-12-15"
    )
    job = {
        "title": "Advertisement no 10-2026",
        "adv_no": "10/2026",
        "announce_date": "2026-12-01",
        "last_date": "2026-12-20",
        "status": "open",
        "file_url": "https://www.bpsc.gob.pk/uploads/Jobs/adv10.pdf",
    }
    rec = normalize_bpsc_job(job)
    assert rec["source"] == "bpsc"
    assert rec["listing_id"] == "bpsc-adv-10-2026"
    assert rec["provinces"] == ["Balochistan"]
    assert rec["cities"] == ["Quetta"]
    assert rec["apply_url"] == "https://www.bpsc.gob.pk/apply_now"


def test_beat_schedule_has_bpsc():
    assert "bpsc-scrape" in BEAT_SCHEDULE
    assert BEAT_SCHEDULE["bpsc-scrape"]["task"] == "tasks.scrape_bpsc"
