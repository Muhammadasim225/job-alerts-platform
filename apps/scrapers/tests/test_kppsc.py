"""Tests for KPPSC scraper, parser, normalizer, and Beat schedule."""

from kppsc.normalizer import normalize_kppsc_post
from kppsc.parser import parse_kppsc_advertisement, parse_kppsc_links

from beat_schedule import BEAT_SCHEDULE


def test_parse_kppsc_advertisement_and_normalize():
    html = """
    <a href="https://www.kppsc.gov.pk/public/assets/adarchive/files/Advertisement_No_10_2026.pdf">Advt</a>
    <div>Advertisement No: 10/2026</div>
    <div>by 17.12.2026. (Till 5:00 PM). Application fee of Rs.500/-</div>
    <div>Serial No: 1</div>
    <div>FEMALE LIBRARIAN (MINORITY QUOTA)</div>
    <div>Qualification:</div><div>Master's Degree in Library Science</div>
    <div>Minimum Age:</div><div>21</div>
    <div>Maximum Age:</div><div>35</div>
    <div>Gender:</div><div>Female</div>
    <div>BPS:</div><div>17</div>
    <div>Department:</div><div>ELEMENTARY &amp; SECONDARY EDUCATION DEPARTMENT</div>
    <div>Vacancy:</div><div>1</div>
    <div>Allocation:</div><div>Merit</div>
    <div>Serial No: 2</div>
    <div>SUB ACCOUNTANT</div>
    <div>Qualification:</div><div>Bachelor degree in Commerce</div>
    <div>Minimum Age:</div><div>21</div>
    <div>Maximum Age:</div><div>35</div>
    <div>Gender:</div><div>Both Male &amp; Female</div>
    <div>BPS:</div><div>16</div>
    <div>Department:</div><div>FINANCE DEPARTMENT</div>
    <div>Vacancy:</div><div>49</div>
    <div>Allocation:</div><div>ALLOCATION</div>
    """
    parsed = parse_kppsc_advertisement(html)
    assert parsed["adv_no"] == "10/2026"
    assert parsed["last_date"] == "2026-12-17"
    assert parsed["fee_pkr"] == 500
    assert parsed["adv_pdf_url"].endswith("Advertisement_No_10_2026.pdf")
    assert len(parsed["posts"]) == 2
    assert parsed["posts"][1]["total_posts"] == 49

    rec = normalize_kppsc_post(
        parsed["posts"][0],
        adv_no=parsed["adv_no"],
        last_date=parsed["last_date"],
        fee_pkr=parsed["fee_pkr"],
        adv_pdf_url=parsed["adv_pdf_url"],
    )
    assert rec["source"] == "kppsc"
    assert rec["listing_id"] == "kppsc-adv-10-2026-sr-1"
    assert rec["provinces"] == ["Khyber Pakhtunkhwa"]
    assert rec["cities"] == ["Peshawar"]
    assert rec["advert_facts"]["gender"] == "female"
    assert rec["vacancies"][0]["bps_min"] == 17
    assert rec["vacancies"][0]["fee_pkr"] == 500
    assert rec["apply_url"] == "https://apply.kppsc.gov.pk/"


def test_parse_kppsc_links():
    html = """
    <a href="https://www.kppsc.gov.pk/public/assets/schedule/files/19th_schedule_2026.pdf">19th Schedule CBT</a>
    <a href="https://www.kppsc.gov.pk/interview/interview_details/3475">PMS Officer Interview</a>
    """
    sched = parse_kppsc_links(html, "schedule/files/")
    iv = parse_kppsc_links(html, "interview_details/")
    assert len(sched) == 1
    assert len(iv) == 1


def test_beat_schedule_has_kppsc():
    assert "kppsc-scrape" in BEAT_SCHEDULE
    assert BEAT_SCHEDULE["kppsc-scrape"]["task"] == "tasks.scrape_kppsc"
