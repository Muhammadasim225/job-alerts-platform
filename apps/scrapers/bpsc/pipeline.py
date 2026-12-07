"""End-to-end BPSC crawl + normalize + store pipeline (Jobs, Exams, Interviews, Results, Syllabi)."""

from __future__ import annotations

import json
import logging
import time
from datetime import UTC, datetime

from common_dedup import mark_done, should_process

import config
from bpsc.client import BPSC_BASE_URL, download_bpsc_file, fetch_html
from bpsc.normalizer import normalize_bpsc_job
from bpsc.parser import parse_bpsc_jobs, parse_bpsc_table
from nts.normalizer import save_normalized
from nts.parser import parse_file
from nts.store import store_record

log = logging.getLogger(__name__)


def crawl_bpsc(*, include_closed: bool = False, results_limit: int = 50) -> dict:
    """Fetch BPSC Jobs, Exam Schedules, Interview Schedules, Results, and Syllabi."""
    jobs_html = fetch_html("BPSC/pages?jobs")
    all_jobs = parse_bpsc_jobs(jobs_html, BPSC_BASE_URL)
    jobs = all_jobs if include_closed else [j for j in all_jobs if j["status"] == "open"]

    exams = parse_bpsc_table(fetch_html("BPSC/pages?exams"), BPSC_BASE_URL, limit=results_limit)
    interviews = parse_bpsc_table(fetch_html("BPSC/pages?interview"), BPSC_BASE_URL, limit=results_limit)
    results = parse_bpsc_table(fetch_html("BPSC/pages?result"), BPSC_BASE_URL, limit=results_limit)
    syllabi = parse_bpsc_table(fetch_html("BPSC/pages?Syllabi"), BPSC_BASE_URL, limit=results_limit)

    return {
        "scraped_at": datetime.now(UTC).isoformat(),
        "total_jobs_found": len(all_jobs),
        "jobs": jobs,
        "exams": exams,
        "interviews": interviews,
        "results": results,
        "syllabi": syllabi,
    }


def run_bpsc_pipeline(*, include_closed: bool = False, results_limit: int = 50, force: bool = False) -> dict:
    """Scrape BPSC jobs/exams/interviews/results, normalize jobs, and store to Postgres."""
    started = time.monotonic()
    crawl = crawl_bpsc(include_closed=include_closed, results_limit=results_limit)

    stored_count = 0
    skipped_unchanged = 0
    open_count = 0
    records: list[dict] = []
    errors: list[dict] = []

    for job in crawl["jobs"]:
        item_key = f"bpsc:{job.get('adv_no') or job.get('file_url') or job.get('title')}"
        fp_payload = {"title": job.get("title"), "last_date": job.get("last_date"), "file_url": job.get("file_url")}
        if not should_process(item_key, fp_payload, force=force):
            skipped_unchanged += 1
            continue
        try:
            local_path: str | None = None
            pdf_text: str | None = None
            if job.get("file_url"):
                downloaded = download_bpsc_file(job["file_url"])
                if downloaded:
                    try:
                        local_path = str(downloaded.relative_to(config.DATA_DIR))
                    except ValueError:
                        local_path = str(downloaded)
                    if downloaded.suffix.lower() == ".pdf":
                        try:
                            doc = parse_file(downloaded)
                            pdf_text = doc.text
                        except Exception as exc:
                            log.debug("Could not parse BPSC PDF %s: %s", downloaded, exc)

            record = normalize_bpsc_job(job, local_file_path=local_path, pdf_text=pdf_text)
            if record["status"] == "open":
                open_count += 1
            save_normalized(record)
            records.append(record)
            res = store_record(record)
            if res is not None:
                stored_count += 1
            mark_done(item_key, fp_payload)
        except Exception as exc:
            log.exception("Failed to process BPSC job %s", job.get("title"))
            errors.append({"title": job.get("title"), "error": f"{type(exc).__name__}: {exc}"})

    config.RUNS_DIR.mkdir(parents=True, exist_ok=True)
    snapshot = {
        "scraped_at": crawl["scraped_at"],
        "exams": crawl["exams"],
        "interviews": crawl["interviews"],
        "results": crawl["results"],
        "syllabi": crawl["syllabi"],
    }
    (config.RUNS_DIR / "bpsc_results_latest.json").write_text(
        json.dumps(snapshot, ensure_ascii=False, indent=2),
        encoding="utf8",
    )

    return {
        "source": "bpsc",
        "jobs_candidate": len(crawl["jobs"]),
        "jobs_open": open_count,
        "records_normalized": len(records),
        "records_stored": stored_count,
        "exams": len(crawl["exams"]),
        "interviews": len(crawl["interviews"]),
        "results": len(crawl["results"]),
        "syllabi": len(crawl["syllabi"]),
        "errors": errors,
        "duration_s": round(time.monotonic() - started, 1),
    }
