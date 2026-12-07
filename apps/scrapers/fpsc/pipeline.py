"""End-to-end FPSC crawl + PDF case extraction + normalize + store pipeline."""

from __future__ import annotations

import json
import logging
import time
from datetime import UTC, datetime

import config
from fpsc.advert_pdf import extract_fpsc_advert_cases
from fpsc.client import (
    download_fpsc_pdf,
    extract_pdf_links,
    extract_rsc_json_array,
    fetch_html,
)
from fpsc.normalizer import normalize_fpsc_case
from nts.normalizer import save_normalized
from nts.store import store_record

log = logging.getLogger(__name__)


def crawl_fpsc(*, results_limit: int = 50) -> dict:
    """Fetch FPSC GR/CSS/SOPE job pages, Merit List results, and Exam Schedules."""
    gr_html = fetch_html("/Jobs?section=GR")
    gr_jobs = extract_rsc_json_array(gr_html, "initialJobs")
    gr_pdfs: list[dict[str, str]] = []
    seen_urls: set[str] = set()

    for entry in gr_jobs:
        desc = entry.get("description") or ""
        title = entry.get("title") or "FPSC Consolidated Advertisement"
        for pdf_url in extract_pdf_links(desc):
            if "consolidated_advertisement" in pdf_url.lower() and pdf_url not in seen_urls:
                seen_urls.add(pdf_url)
                gr_pdfs.append({"title": title, "url": pdf_url, "date": entry.get("date") or ""})

    if not gr_pdfs:
        for pdf_url in extract_pdf_links(gr_html):
            if "consolidated_advertisement" in pdf_url.lower() and pdf_url not in seen_urls:
                seen_urls.add(pdf_url)
                gr_pdfs.append({"title": "FPSC Consolidated Advertisement", "url": pdf_url, "date": ""})

    css_html = fetch_html("/Jobs?section=CSS")
    css_jobs = extract_rsc_json_array(css_html, "initialJobs")

    merit_html = fetch_html("/Results?section=Merit%20List")
    merit_results = extract_rsc_json_array(merit_html, "initialResults")[:results_limit]

    sched_html = fetch_html("/Schedule?section=Exams/GR")
    schedules = extract_rsc_json_array(sched_html, "initialSchedules")[:results_limit]

    return {
        "scraped_at": datetime.now(UTC).isoformat(),
        "gr_jobs": gr_jobs,
        "gr_pdfs": gr_pdfs,
        "css_jobs": css_jobs,
        "merit_results": merit_results,
        "schedules": schedules,
    }


def run_fpsc_pipeline(*, results_limit: int = 50) -> dict:
    """Scrape FPSC Consolidated Advertisements, extract per-case jobs, and store to Postgres."""
    started = time.monotonic()
    crawl = crawl_fpsc(results_limit=results_limit)

    cases_found = 0
    stored_count = 0
    records: list[dict] = []
    errors: list[dict] = []

    for pdf_meta in crawl["gr_pdfs"]:
        pdf_path = download_fpsc_pdf(pdf_meta["url"])
        if not pdf_path:
            errors.append({"url": pdf_meta["url"], "error": "Failed to download FPSC PDF"})
            continue

        try:
            rel_path = str(pdf_path.relative_to(config.DATA_DIR))
        except ValueError:
            rel_path = str(pdf_path)

        parsed = extract_fpsc_advert_cases(pdf_path)
        for case in parsed["cases"]:
            cases_found += 1
            try:
                record = normalize_fpsc_case(
                    case,
                    advert_title=pdf_meta["title"],
                    advert_url=pdf_meta["url"],
                    advert_path=rel_path,
                    announce_date=parsed["announce_date"] or pdf_meta.get("date") or None,
                    default_closing_date=parsed["closing_date"],
                    test_date=parsed["test_date"],
                )
                save_normalized(record)
                records.append(record)
                res = store_record(record)
                if res is not None:
                    stored_count += 1
            except Exception as exc:
                cno = case.get("case_no")
                log.exception("Failed to normalize/store FPSC case %s", cno)
                errors.append({"case_no": cno, "error": f"{type(exc).__name__}: {exc}"})

    config.RUNS_DIR.mkdir(parents=True, exist_ok=True)
    snapshot = {
        "scraped_at": crawl["scraped_at"],
        "gr_pdfs": crawl["gr_pdfs"],
        "css_jobs": crawl["css_jobs"],
        "merit_results": crawl["merit_results"],
        "schedules": crawl["schedules"],
    }
    (config.RUNS_DIR / "fpsc_results_latest.json").write_text(
        json.dumps(snapshot, ensure_ascii=False, indent=2),
        encoding="utf8",
    )

    return {
        "source": "fpsc",
        "advert_pdfs": len(crawl["gr_pdfs"]),
        "cases_found": cases_found,
        "cases_normalized": len(records),
        "cases_stored": stored_count,
        "merit_results": len(crawl["merit_results"]),
        "schedules": len(crawl["schedules"]),
        "errors": errors,
        "duration_s": round(time.monotonic() - started, 1),
    }
