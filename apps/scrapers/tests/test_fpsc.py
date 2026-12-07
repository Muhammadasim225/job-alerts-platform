"""Tests for FPSC scraper, RSC payload extraction, normalizer, and Beat schedule."""

from beat_schedule import BEAT_SCHEDULE
from fpsc.client import extract_pdf_links, extract_rsc_json_array
from fpsc.normalizer import normalize_fpsc_case


def test_extract_rsc_json_array_and_pdf_links():
    html = (
        r'<script>self.__next_f.push([1,"5:{\"initialSection\":\"GR\",'
        r'\"initialJobs\":[{\"id\":104,\"category\":\"GR\",\"title\":\"GR – Consolidated Advertisement No. 4A/2026\",'
        r'\"date\":\"2026-11-30\",\"description\":\"<a href=\\\"/uploads/content/1796037081936_Consolidated_Advertisement_No._4A-2026.pdf\\\">Click here</a>\"}]}"]);</script>'
    )
    jobs = extract_rsc_json_array(html, "initialJobs")
    assert len(jobs) == 1
    assert jobs[0]["id"] == 104
    pdfs = extract_pdf_links(jobs[0]["description"])
    assert pdfs == [
        "https://www.fpsc.gov.pk/uploads/content/1796037081936_Consolidated_Advertisement_No._4A-2026.pdf"
    ]


def test_normalize_fpsc_case():
    case = {
        "case_no": "F.4-223/2026-R",
        "post_with_scale": "DEPUTY CHIEF INVESTIGATOR (CENTER) (BS-18), Permanent",
        "department": "Bureau of Aircraft Safety Investigation Pakistan (BASIP), Ministry of Defence",
        "qualification": "Second Class or Grade 'C' Master or Bachelor's degree in Aerospace.",
        "age_limit": "25-35 years plus five (5) years general relaxation in upper age limit.",
        "total_posts": 1,
        "vacancies_raw": "One (1).",
        "domicile_quota": "Punjab (Open Merit)",
        "place_of_posting": "Anywhere in Pakistan.",
        "closing_date": "2026-12-14",
    }
    record = normalize_fpsc_case(
        case,
        advert_title="GR – Consolidated Advertisement No. 4A/2026",
        advert_url="https://www.fpsc.gov.pk/uploads/content/4A.pdf",
        announce_date="2026-11-27",
        default_closing_date="2026-12-14",
        test_date="2026-12-22",
    )
    assert record["source"] == "fpsc"
    assert record["listing_id"] == "fpsc-case-f-4-223-2026-r"
    assert record["last_date"] == "2026-12-14"
    assert record["announce_date"] == "2026-11-27"
    assert record["test_date"] == "2026-12-22"
    assert "Federal" in record["provinces"]
    assert "Punjab" in record["provinces"]
    assert record["vacancies"][0]["bps_min"] == 18
    assert record["vacancies"][0]["fee_pkr"] == 750
    assert record["vacancies"][0]["age_min"] == 25
    assert record["vacancies"][0]["age_max"] == 40
    assert record["vacancies"][0]["total_posts"] == 1


def test_beat_schedule_has_fpsc():
    assert "fpsc-scrape" in BEAT_SCHEDULE
    assert BEAT_SCHEDULE["fpsc-scrape"]["task"] == "tasks.scrape_fpsc"
