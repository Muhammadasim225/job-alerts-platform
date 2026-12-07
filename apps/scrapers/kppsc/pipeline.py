"""End-to-end KPPSC crawl + normalize + store pipeline (Jobs, Schedules, Results, Interviews)."""

from __future__ import annotations

import json
import logging
import time
from datetime import UTC, datetime

import config
from kppsc.client import KPPSC_BASE_URL, download_kppsc_pdf, fetch_html
from kppsc.normalizer import normalize_kppsc_post
from kppsc.parser import parse_kppsc_advertisement, parse_kppsc_links
from nts.normalizer import save_normalized
from nts.store import store_record

log = logging.getLogger(__name__)


def crawl_kppsc(*, results_limit: int = 50) -> dict:
    """Fetch KPPSC current advertisement posts, CBT/interview schedules, and results."""
    adv_html = fetch_html("advertisement")
    adv_data = parse_kppsc_advertisement(adv_html, KPPSC_BASE_URL)

    sched_html = fetch_html("schedule/")
    schedules = parse_kppsc_links(sched_html, "schedule/files/", KPPSC_BASE_URL, limit=results_limit)

    test_res_html = fetch_html("testresults")
    test_results = parse_kppsc_links(test_res_html, "downloads/files/", KPPSC_BASE_URL, limit=results_limit)

    interview_html = fetch_html("interview/")
    interviews = parse_kppsc_links(interview_html, "interview/interview_details/", KPPSC_BASE_URL, limit=results_limit)

    return {
        "scraped_at": datetime.now(UTC).isoformat(),
        "adv_no": adv_data["adv_no"],
        "last_date": adv_data["last_date"],
        "fee_pkr": adv_data["fee_pkr"],
        "adv_pdf_url": adv_data["adv_pdf_url"],
        "posts": adv_data["posts"],
        "schedules": schedules,
        "test_results": test_results,
        "interviews": interviews,
    }


def run_kppsc_pipeline(*, results_limit: int = 50) -> dict:
    """Scrape KPPSC advertisement posts, normalize, store to Postgres, and snapshot schedules/results."""
    started = time.monotonic()
    crawl = crawl_kppsc(results_limit=results_limit)

    local_pdf_path: str | None = None
    if crawl.get("adv_pdf_url"):
        pdf_path = download_kppsc_pdf(crawl["adv_pdf_url"])
        if pdf_path:
            try:
                local_pdf_path = str(pdf_path.relative_to(config.DATA_DIR))
            except ValueError:
                local_pdf_path = str(pdf_path)

    stored_count = 0
    records: list[dict] = []
    errors: list[dict] = []

    for post in crawl["posts"]:
        try:
            record = normalize_kppsc_post(
                post,
                adv_no=crawl["adv_no"],
                last_date=crawl["last_date"],
                fee_pkr=crawl["fee_pkr"],
                adv_pdf_url=crawl["adv_pdf_url"],
                local_pdf_path=local_pdf_path,
            )
            save_normalized(record)
            records.append(record)
            res = store_record(record)
            if res is not None:
                stored_count += 1
        except Exception as exc:
            log.exception("Failed to process KPPSC post Sr. %s", post.get("serial_no"))
            errors.append({"serial_no": post.get("serial_no"), "error": f"{type(exc).__name__}: {exc}"})

    config.RUNS_DIR.mkdir(parents=True, exist_ok=True)
    snapshot = {
        "scraped_at": crawl["scraped_at"],
        "schedules": crawl["schedules"],
        "test_results": crawl["test_results"],
        "interviews": crawl["interviews"],
    }
    (config.RUNS_DIR / "kppsc_results_latest.json").write_text(
        json.dumps(snapshot, ensure_ascii=False, indent=2),
        encoding="utf8",
    )

    return {
        "source": "kppsc",
        "adv_no": crawl["adv_no"],
        "posts_found": len(crawl["posts"]),
        "records_normalized": len(records),
        "records_stored": stored_count,
        "schedules": len(crawl["schedules"]),
        "test_results": len(crawl["test_results"]),
        "interviews": len(crawl["interviews"]),
        "errors": errors,
        "duration_s": round(time.monotonic() - started, 1),
    }
