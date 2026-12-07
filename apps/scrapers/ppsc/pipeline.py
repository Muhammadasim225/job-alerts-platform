"""End-to-end PPSC crawl + normalize + store pipeline (Jobs, Results & Exam Schedules)."""

from __future__ import annotations

import json
import logging
import time
from datetime import UTC, datetime

import config
from nts.normalizer import save_normalized
from nts.store import store_record
from ppsc.advert_pdf import download_ppsc_pdf, extract_cases_from_advert_pdf
from ppsc.client import PpscSession
from ppsc.normalizer import normalize_ppsc_job
from ppsc.parser import (
    parse_exam_schedule,
    parse_homepage_adverts,
    parse_jobs_table,
    parse_post_detail,
    parse_results_table,
)

log = logging.getLogger(__name__)


def crawl_ppsc(*, include_details: bool = True, results_limit: int = 50) -> dict:
    """Fetch PPSC Jobs, Written Results, Final Results, and Exam Schedules."""
    session = PpscSession()
    base_url, home_html = session.init_session()
    adverts = parse_homepage_adverts(home_html, base_url)

    jobs_url, jobs_html = session.fetch("Jobs.aspx")
    jobs = parse_jobs_table(jobs_html)

    enriched_jobs: list[dict] = []
    for row in jobs:
        detail: dict = {}
        if include_details and row.get("postback_target"):
            try:
                _, detail_html = session.postback(jobs_url, jobs_html, row["postback_target"])
                detail = parse_post_detail(detail_html)
            except Exception as exc:
                log.warning("PPSC detail postback failed for %s: %s", row.get("case_no"), exc)
        enriched_jobs.append({"row": row, "detail": detail, "advert": adverts.get(row.get("ad_no", ""))})

    _, written_html = session.fetch("WrittenResults.aspx")
    written_results = parse_results_table(written_html, "written", base_url, limit=results_limit)

    _, final_html = session.fetch("FinalResults.aspx")
    final_results = parse_results_table(final_html, "final", base_url, limit=results_limit)

    _, schedule_html = session.fetch("ExamsSchedules.aspx")
    exam_schedules = parse_exam_schedule(schedule_html)

    return {
        "scraped_at": datetime.now(UTC).isoformat(),
        "adverts": adverts,
        "jobs": enriched_jobs,
        "written_results": written_results,
        "final_results": final_results,
        "exam_schedules": exam_schedules,
    }


def run_ppsc_pipeline(*, include_details: bool = True, results_limit: int = 50) -> dict:
    """Scrape PPSC, normalize open jobs, store to Postgres (if configured), and snapshot results."""
    started = time.monotonic()
    crawl = crawl_ppsc(include_details=include_details, results_limit=results_limit)

    stored_count = 0
    errors: list[dict] = []
    records: list[dict] = []
    pdf_cases_by_ad: dict[str, dict[str, dict]] = {}

    for ad_no, advert in crawl["adverts"].items():
        pdf_path = download_ppsc_pdf(advert["url"], ad_no)
        if pdf_path:
            try:
                advert["path"] = str(pdf_path.relative_to(config.DATA_DIR))
            except ValueError:
                advert["path"] = str(pdf_path)
            try:
                pdf_cases_by_ad[ad_no] = extract_cases_from_advert_pdf(pdf_path)
            except Exception as exc:
                log.warning("Failed to parse PPSC advert PDF %s: %s", pdf_path, exc)

    for item in crawl["jobs"]:
        try:
            ad_no = item["row"].get("ad_no", "")
            case_no = item["row"].get("case_no", "")
            pdf_case_info = pdf_cases_by_ad.get(ad_no, {}).get(case_no)
            record = normalize_ppsc_job(item["row"], item["detail"], item["advert"], pdf_case_info=pdf_case_info)
            save_normalized(record)
            records.append(record)
            res = store_record(record)
            if res is not None:
                stored_count += 1
        except Exception as exc:
            case_no = item["row"].get("case_no")
            log.exception("Failed to normalize/store PPSC case %s", case_no)
            errors.append({"case_no": case_no, "error": f"{type(exc).__name__}: {exc}"})

    config.RUNS_DIR.mkdir(parents=True, exist_ok=True)
    snapshot = {
        "scraped_at": crawl["scraped_at"],
        "written_results": crawl["written_results"],
        "final_results": crawl["final_results"],
        "exam_schedules": crawl["exam_schedules"],
    }
    (config.RUNS_DIR / "ppsc_results_latest.json").write_text(
        json.dumps(snapshot, ensure_ascii=False, indent=2),
        encoding="utf8",
    )

    return {
        "source": "ppsc",
        "jobs_found": len(crawl["jobs"]),
        "jobs_normalized": len(records),
        "jobs_stored": stored_count,
        "written_results": len(crawl["written_results"]),
        "final_results": len(crawl["final_results"]),
        "exam_schedules": len(crawl["exam_schedules"]),
        "errors": errors,
        "duration_s": round(time.monotonic() - started, 1),
    }
