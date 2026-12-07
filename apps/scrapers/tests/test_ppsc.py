"""Tests for PPSC scraper, parser, normalizer, and Beat schedule."""

from ppsc.advert_pdf import canonical_case_no, parse_syllabus_text
from ppsc.client import strip_session_id
from ppsc.normalizer import normalize_ppsc_job
from ppsc.parser import (
    parse_exam_schedule,
    parse_homepage_adverts,
    parse_jobs_table,
    parse_post_detail,
    parse_results_table,
)

from beat_schedule import BEAT_SCHEDULE


def test_strip_session_id():
    url = "https://www.ppsc.gop.pk/(S(yma5v0gvikvr12yucgbpyb4e))/WrittenResults/12A2026.pdf"
    assert strip_session_id(url) == "https://www.ppsc.gop.pk/WrittenResults/12A2026.pdf"


def test_parse_homepage_adverts():
    html = """
    <a href="Adds/Advt No-13-2026 22-11-2026  X7 Version.pdf">Advertisement No 13/2026</a>
    <a href="Adds/PMS Advt No.12-2026 PMS on 08-11-2026.pdf">Advertisement No 12/2026</a>
    """
    adverts = parse_homepage_adverts(html, "https://www.ppsc.gop.pk/(S(abc123))/default.aspx")
    assert "13/2026" in adverts
    assert "12/2026" in adverts
    assert "(S(" not in adverts["13/2026"]["url"]


def test_parse_jobs_table_and_normalize():
    jobs_html = """
    <table>
      <tr>
        <th>SR NO</th><th>AD NO</th><th>CASE NO</th><th>POST NAME</th>
        <th>FEE (Rs)</th><th>DEPARTMENT</th><th>AD DATE</th><th>CLOSING DATE</th>
      </tr>
      <tr>
        <td>1</td><td>13/2026</td><td>6K2026</td>
        <td><a href="javascript:__doPostBack(&#39;ctl00$ContentPlaceHolder1$ctl06&#39;,&#39;&#39;)">GIS ANALYST</a></td>
        <td>600</td><td>FORESTRY &amp; WILDLIFE DEPARTMENT</td><td>22-11-2026</td><td>07-12-2026</td>
      </tr>
    </table>
    """
    rows = parse_jobs_table(jobs_html)
    assert len(rows) == 1
    assert rows[0]["case_no"] == "6K2026"
    assert rows[0]["fee_pkr"] == 600
    assert rows[0]["postback_target"] == "ctl00$ContentPlaceHolder1$ctl06"

    detail_html = """
    <table>
      <tr><td>Department:</td><td>FORESTRY &amp; WILDLIFE DEPARTMENT</td></tr>
      <tr><td>Advertisement Number:</td><td>13/2026</td></tr>
      <tr><td>Case Number:</td><td>6K2026</td></tr>
      <tr><td>Qualification:</td><td>Master's degree in GIS or Space Science.</td></tr>
      <tr><td>Total Number of Posts:</td><td>1</td></tr>
      <tr><td>Pay Scale:</td><td>BS-17</td></tr>
      <tr><td>Age:</td><td>Male: 24 to 30 + 05 = 35 Years Female: 24 to 30 + 08 = 38 Years</td></tr>
      <tr><td>Eligibililty:</td><td>Male, Female &amp; Transgender</td></tr>
      <tr><td>Place Of Posting:</td><td>Lahore / Anywhere in Punjab</td></tr>
    </table>
    """
    detail = parse_post_detail(detail_html)
    assert detail["total_posts"] == 1
    assert detail["pay_scale"] == "BS-17"

    record = normalize_ppsc_job(
        rows[0],
        detail,
        {"title": "Advertisement No 13/2026", "url": "https://www.ppsc.gop.pk/Adds/Advt-13-2026.pdf"},
    )
    assert record["source"] == "ppsc"
    assert record["listing_id"] == "ppsc-case-6k2026"
    assert record["kind"] == "job"
    assert record["last_date"] == "2026-12-07"
    assert record["announce_date"] == "2026-11-22"
    assert record["provinces"] == ["Punjab"]
    assert "Lahore" in record["cities"]
    assert record["advert_facts"]["gender"] == "both"
    assert record["vacancies"][0]["bps_min"] == 17
    assert record["vacancies"][0]["bps_max"] == 17
    assert record["vacancies"][0]["fee_pkr"] == 600
    assert len(record["attachments"]) == 1


def test_parse_results_and_schedule():
    results_html = """
    <table>
      <tr><th>Result Date</th><th>Case No</th><th>Post</th></tr>
      <tr>
        <td>26-11-2026</td><td>12A2026</td>
        <td><a href="WrittenResults/12A2026_261126154821.pdf">ASSISTANT (BS-16)</a></td>
      </tr>
    </table>
    """
    res = parse_results_table(results_html, "written", "https://www.ppsc.gop.pk/(S(abc))/WrittenResults.aspx")
    assert len(res) == 1
    assert res[0]["case_no"] == "12A2026"
    assert res[0]["pdf_url"] == "https://www.ppsc.gop.pk/WrittenResults/12A2026_261126154821.pdf"

    sched_html = """
    <table>
      <tr><th>DATE</th><th>SUBJECT</th><th>DEPARTMENT</th><th>CASE NO</th><th>TIME</th></tr>
      <tr><td>28-11-2026</td><td>INTELLIGENCE OFFICER</td><td>SPECIAL BRANCH</td><td>10H2026</td><td>10:00 AM TO 12:00 NOON</td></tr>
    </table>
    """
    sched = parse_exam_schedule(sched_html)
    assert len(sched) == 1
    assert sched[0]["case_no"] == "10H2026"


def test_beat_schedule_has_ppsc():
    assert "ppsc-scrape" in BEAT_SCHEDULE
    assert BEAT_SCHEDULE["ppsc-scrape"]["task"] == "tasks.scrape_ppsc"


def test_advert_pdf_case_and_syllabus_parsing():
    assert canonical_case_no("06-RK/2026") == "6K2026"
    assert canonical_case_no("12-RH/2026") == "12H2026"
    assert canonical_case_no("105-RC/2026") == "105C2026"

    syl_text = (
        "One paper MCQ type written test of 100 Marks and 90 minutes duration. "
        'Syllabus is as under: "Qualification related Questions" (80%) "General Knowledge" (20%)'
    )
    parsed = parse_syllabus_text(syl_text)
    assert parsed == [
        {"subject": "Qualification related Questions", "weight_percent": 80},
        {"subject": "General Knowledge", "weight_percent": 20},
    ]
