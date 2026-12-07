"""Tests for AIOU official-source scrapers (`careers.aiou.edu.pk` and `aiou.edu.pk/jobs`)."""

from __future__ import annotations

import pytest
from aiou.client import clean_aiou_url
from aiou.normalizer import normalize_aiou_noticeboard_job, normalize_aiou_portal_job
from aiou.parser import (
    extract_posted_on_and_deadline,
    parse_noticeboard_jobs,
    parse_portal_detail,
    parse_portal_jobs,
)
from aiou.pipeline import crawl_aiou
from ssrf_guard import is_official_url

from beat_schedule import BEAT_SCHEDULE


def test_ssrf_allows_aiou_and_blocks_private_and_aggregators():
    assert is_official_url("https://www.aiou.edu.pk/jobs")
    assert is_official_url("https://careers.aiou.edu.pk/JobListing")
    assert not is_official_url("http://172.16.50.153/sites/default/files/leaked.pdf")
    assert not is_official_url("https://rozee.pk/job/1884278")
    assert not is_official_url("https://jobz.pk/aiou-vacancies/")
    assert not is_official_url("https://epaper.dawn.com/")
    assert (
        clean_aiou_url("/sites/default/files/2026-12/Research Assistant Project Post_03122026.pdf")
        == "https://www.aiou.edu.pk/sites/default/files/2026-12/Research%20Assistant%20Project%20Post_03122026.pdf"
    )
    with pytest.raises(ValueError):
        clean_aiou_url("http://172.16.50.153/internal.pdf")


def test_parse_portal_jobs_empty_and_populated():
    empty_html = """
    <table class="table">
      <thead><tr><th>Job Title</th><th>Pay Scale</th><th>Qualification</th><th>Experience</th>
      <th>Location</th><th>Job Type</th><th>No. of Posts</th><th>Status</th><th>Action</th></tr></thead>
      <tbody></tbody>
    </table>
    """
    assert parse_portal_jobs(empty_html) == []

    live_html = """
    <table class="table">
      <thead><tr><th>Job Title</th><th>Pay Scale</th><th>Qualification</th><th>Experience</th>
      <th>Location</th><th>Job Type</th><th>No. of Posts</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>
        <tr>
          <td>Lecturer (Computer Science)</td>
          <td>BPS-18</td>
          <td>MS/MPhil</td>
          <td>Nil</td>
          <td>Islamabad</td>
          <td>Regular</td>
          <td>3</td>
          <td>Open</td>
          <td><a href="/PublicJobDetails/205">View</a></td>
        </tr>
      </tbody>
    </table>
    """
    rows = parse_portal_jobs(live_html)
    assert len(rows) == 1
    assert rows[0]["detail_id"] == "205"
    assert rows[0]["detail_url"] == "https://careers.aiou.edu.pk/PublicJobDetails/205"
    assert rows[0]["no_of_posts"] == 3
    assert rows[0]["status"] == "open"

    detail_html = """
    <div><strong>Job Posted On</strong><span>01-12-2026</span></div>
    <div><strong>Apply Before</strong><span>31-12-2026</span></div>
    <div><strong>Job Type</strong><span>Regular</span></div>
    <div><strong>Directorate</strong><span>Human Resource</span></div>
    <div><strong>Pay Scale</strong><span>BPS-18</span></div>
    <div><strong>Location</strong><span>Islamabad</span></div>
    """
    detail = parse_portal_detail(detail_html, detail_url=rows[0]["detail_url"])
    assert detail["posted_on"] == "2026-12-01"
    assert detail["apply_before"] == "2026-12-31"
    assert detail["directorate"] == "Human Resource"

    rec = normalize_aiou_portal_job(rows[0], detail=detail)
    assert rec["source"] == "aiou"
    assert rec["organization"] == "Allama Iqbal Open University"
    assert rec["last_date"] == "2026-12-31"
    assert rec["vacancies"][0]["bps_min"] == 18
    assert rec["vacancies"][0]["total_posts"] == 3
    assert rec["advert_facts"]["provenance"] == "portal-table"


def test_parse_noticeboard_filters_comments_private_ip_and_reference_docs():
    html = """
    <!-- <div class="box-content"><h4 class="title">FINAL MERIT LIST</h3>
      <a href="/sites/default/files/2026-08/FINAL%20MERIT%20LIST.pdf">View</a></div></div></div> -->
    <div>Jobs Currently Available</div>
    <div class="box-content"><div class="content-inner">
      <div class="box-title"><h4 class="title">Online Job Portal</h3></div>
      <div class="action"><a class="btn-inline" href="https://careers.aiou.edu.pk/">Click</a></div>
    </div></div></div>
    <div class="box-content"><div class="content-inner">
      <div class="box-title"><h4 class="title">HEC Criteria for Faculty Appointment</h3></div>
      <div class="action"><a class="btn-inline" href="/sites/default/files/2026-06/HEC%20Criteria.pdf">View</a></div>
    </div></div></div>
    <div class="box-content"><div class="content-inner">
      <div class="box-title"><h4 class="title">Leaked Internal Link</h3></div>
      <div class="action"><a class="btn-inline" href="http://172.16.50.153/test.pdf">View</a></div>
    </div></div></div>
    <div class="box-content"><div class="content-inner">
      <div class="box-title"><h4 class="title">Research Assistant Project Post</h3></div>
      <div class="action"><a class="btn-inline" href="/sites/default/files/2026-12/Research%20Assistant%20Project%20Post_03122026.pdf">Adv</a></div>
    </div></div></div>
    <div class="box-content"><div class="content-inner">
      <div class="box-title"><h4 class="title">Addendum for Advertisement (Faculty)</h3></div>
      <div class="action"><a class="btn-inline" href="/sites/default/files/2026-06/Addendum%20Job.jpg.jpeg">Adv</a></div>
    </div></div></div>
    <div class="box-content"><div class="content-inner">
      <div class="box-title"><h4 class="title">Legacy Notice</h3></div>
      <div class="action"><a class="btn-inline" href="/sites/default/files/2024-05/IFG-36.doc">Adv</a></div>
    </div></div></div>
    """
    items = parse_noticeboard_jobs(html)
    assert len(items) == 3
    assert items[0]["title"] == "Research Assistant Project Post"
    assert items[0]["posted_folder_ym"] == "2026-12"
    assert items[0]["file_ext"] == "pdf"
    assert items[1]["is_addendum"] is True
    assert items[2]["file_ext"] == "doc"
    assert items[2]["project_ref"] == "IFG-36"


def test_relative_and_explicit_deadlines_and_normalizer():
    _, explicit_d, comp1, _ = extract_posted_on_and_deadline("Last Date to Apply: 31-12-2026")
    assert explicit_d == "2026-12-31"
    assert comp1 is False

    posted, rel_d, comp2, quote = extract_posted_on_and_deadline(
        "Posted on 28.10.2026. Send CV within seven (07) days of publication to amjid.khan@aiou.edu.pk. Stipend Rs. 40,000/- per month."
    )
    assert posted == "2026-10-28"
    assert rel_d == "2026-11-04"
    assert comp2 is True
    assert "seven" in quote.lower()

    # Never guess calendar date if Posted on is absent
    _, no_base_d, comp3, _ = extract_posted_on_and_deadline("Apply within seven (07) days of publication.")
    assert no_base_d is None
    assert comp3 is False

    rec = normalize_aiou_noticeboard_job(
        {
            "title": "Project Posts under HEC funded NRPU",
            "file_url": "https://www.aiou.edu.pk/sites/default/files/2026-10/LIS.pdf",
            "file_ext": "pdf",
            "posted_folder_ym": "2026-10",
            "project_ref": "NRPU-165073",
            "is_addendum": False,
        },
        file_text="Posted on 28.10.2026. Apply within seven (07) days to amjid.khan@aiou.edu.pk. Rs. 40,000/- per month.",
    )
    assert rec["apply_url"] == "mailto:amjid.khan@aiou.edu.pk"
    assert rec["advert_facts"]["deadline_computed"] is True
    assert rec["advert_facts"]["stipend_printed"] == "PKR 40,000/month"


def test_crawl_aiou_tolerates_portal_failure(monkeypatch):
    def _boom():
        raise RuntimeError("portal timeout")

    monkeypatch.setattr("aiou.pipeline.fetch_portal_listing_html", _boom)
    monkeypatch.setattr(
        "aiou.pipeline.fetch_noticeboard_html",
        lambda: (
            "<div>Jobs Currently Available</div>"
            '<div class="box-content"><div class="box-title"><h4 class="title">RA Post</h3></div>'
            '<div class="action"><a href="/sites/default/files/2026-12/ra.pdf">Adv</a></div></div></div>'
        ),
    )
    res = crawl_aiou()
    assert res["portal_total"] == 0
    assert res["noticeboard_total"] == 1
    assert len(res["channel_errors"]) == 1
    assert res["channel_errors"][0]["channel"] == "portal"


def test_beat_schedule_has_aiou():
    assert "aiou-scrape" in BEAT_SCHEDULE
    assert BEAT_SCHEDULE["aiou-scrape"]["task"] == "tasks.scrape_aiou"
