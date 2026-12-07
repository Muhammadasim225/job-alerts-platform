"""End-to-end SPSC crawl + optional OCR + normalize + store pipeline."""

from __future__ import annotations

import json
import logging
import time
from datetime import UTC, datetime

from common_dedup import mark_done, should_process

import config
from nts.normalizer import save_normalized
from nts.store import store_record
from nts.tables import extract_post_table
from spsc.client import SPSC_BASE_URL, download_spsc_pdf, fetch_html
from spsc.normalizer import normalize_spsc_advert
from spsc.parser import parse_advertisements, parse_spsc_results

log = logging.getLogger(__name__)


def crawl_spsc(*, include_closed: bool = False, results_limit: int = 50) -> dict:
    """Fetch SPSC Advertisements, Written Results, and Interview Results."""
    adv_html = fetch_html("advertisement.php")
    all_adverts = parse_advertisements(adv_html, SPSC_BASE_URL)
    adverts = all_adverts if include_closed else [a for a in all_adverts if a["status"] == "open"]

    written_html = fetch_html("written_test_results.php")
    written_results = parse_spsc_results(written_html, "written", SPSC_BASE_URL, limit=results_limit)

    interview_html = fetch_html("interview-results.php")
    interview_results = parse_spsc_results(interview_html, "interview", SPSC_BASE_URL, limit=results_limit)

    return {
        "scraped_at": datetime.now(UTC).isoformat(),
        "total_adverts_found": len(all_adverts),
        "adverts": adverts,
        "written_results": written_results,
        "interview_results": interview_results,
    }


def run_spsc_pipeline(
    *, include_closed: bool = False, results_limit: int = 50, run_ocr: bool = True, force: bool = False
) -> dict:
    """Scrape open SPSC advertisements, optionally OCR scanned PDFs, normalize, and store to Postgres."""
    started = time.monotonic()
    crawl = crawl_spsc(include_closed=include_closed, results_limit=results_limit)

    stored_count = 0
    skipped_unchanged = 0
    records: list[dict] = []
    errors: list[dict] = []

    for adv in crawl["adverts"]:
        item_key = f"spsc:{adv.get('adv_no') or adv.get('pdf_url')}"
        fp_payload = {"last_date": adv.get("last_date"), "status": adv.get("status"), "pdf_url": adv.get("pdf_url")}
        if not should_process(item_key, fp_payload, force=force):
            skipped_unchanged += 1
            continue
        try:
            pdf_path = download_spsc_pdf(adv["pdf_url"])
            rel_path: str | None = None
            table_posts: list[dict] = []
            if pdf_path:
                try:
                    rel_path = str(pdf_path.relative_to(config.DATA_DIR))
                except ValueError:
                    rel_path = str(pdf_path)
                if run_ocr:
                    try:
                        table_posts = extract_post_table(str(pdf_path))
                    except Exception as exc:
                        log.warning("SPSC OCR/table extraction skipped for %s: %s", adv["adv_no"], exc)

            record = normalize_spsc_advert(adv, table_posts=table_posts, local_pdf_path=rel_path)
            save_normalized(record)
            records.append(record)
            res = store_record(record)
            if res is not None:
                stored_count += 1
            mark_done(item_key, fp_payload)
        except Exception as exc:
            log.exception("Failed to process SPSC advert %s", adv.get("adv_no"))
            errors.append({"adv_no": adv.get("adv_no"), "error": f"{type(exc).__name__}: {exc}"})

    config.RUNS_DIR.mkdir(parents=True, exist_ok=True)
    snapshot = {
        "scraped_at": crawl["scraped_at"],
        "adverts": crawl["adverts"],
        "written_results": crawl["written_results"],
        "interview_results": crawl["interview_results"],
    }
    (config.RUNS_DIR / "spsc_results_latest.json").write_text(
        json.dumps(snapshot, ensure_ascii=False, indent=2),
        encoding="utf8",
    )

    return {
        "source": "spsc",
        "adverts_open": len(crawl["adverts"]),
        "adverts_total": crawl["total_adverts_found"],
        "records_normalized": len(records),
        "records_stored": stored_count,
        "written_results": len(crawl["written_results"]),
        "interview_results": len(crawl["interview_results"]),
        "errors": errors,
        "duration_s": round(time.monotonic() - started, 1),
    }
