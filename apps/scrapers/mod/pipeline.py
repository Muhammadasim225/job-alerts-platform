"""End-to-end Ministry of Defence crawl -> dedup -> normalize -> store pipeline."""

from __future__ import annotations

import logging
import time

from common_dedup import mark_done, should_process

import config
from mod.client import download_mod_pdf, fetch_html
from mod.normalizer import normalize_mod_job
from mod.parser import parse_mod_jobs
from nts.normalizer import save_normalized
from nts.parser import parse_file
from nts.store import store_record

log = logging.getLogger(__name__)


def crawl_mod(*, include_closed: bool = True) -> dict:
    """Fetch Ministry of Defence `/Jobs` listings."""
    html_text = fetch_html("Jobs")
    all_rows = parse_mod_jobs(html_text)
    rows = all_rows if include_closed else [r for r in all_rows if r["status"] == "open"]
    return {"total_found": len(all_rows), "rows": rows}


def run_mod_pipeline(*, include_closed: bool = True, force: bool = False, run_ocr: bool = True) -> dict:
    """Scrape MoD `/Jobs`, dedup via Redis, parse PDFs, normalize, and store to Postgres."""
    started = time.monotonic()
    crawl = crawl_mod(include_closed=include_closed)

    stored_count = 0
    skipped_unchanged = 0
    records: list[dict] = []
    errors: list[dict] = []

    for row in crawl["rows"]:
        item_key = f"mod:{row.get('detail_id') or row.get('pdf_url') or row.get('title')}"
        fp_payload = {
            "title": row.get("title"),
            "start_date": row.get("start_date"),
            "last_date": row.get("last_date"),
            "status": row.get("status"),
            "pdf_url": row.get("pdf_url"),
        }
        if not should_process(item_key, fp_payload, force=force):
            skipped_unchanged += 1
            continue

        try:
            local_path: str | None = None
            pdf_text: str | None = None
            if row.get("pdf_url"):
                pdf_path = download_mod_pdf(row["pdf_url"])
                if pdf_path:
                    try:
                        local_path = str(pdf_path.relative_to(config.DATA_DIR))
                    except ValueError:
                        local_path = str(pdf_path)
                    if run_ocr:
                        try:
                            doc = parse_file(pdf_path)
                            pdf_text = doc.text or None
                        except Exception as exc:
                            log.debug("MoD PDF text parse skipped: %s", exc)

            record = normalize_mod_job(row, local_pdf_path=local_path, pdf_text=pdf_text)
            save_normalized(record)
            records.append(record)
            res = store_record(record)
            if res is not None:
                stored_count += 1
            mark_done(item_key, fp_payload)
        except Exception as exc:
            log.exception("Failed processing MoD listing %s", row.get("title"))
            errors.append({"title": row.get("title"), "error": f"{type(exc).__name__}: {exc}"})

    return {
        "source": "mod",
        "rows_selected": len(crawl["rows"]),
        "rows_total": crawl["total_found"],
        "skipped_unchanged": skipped_unchanged,
        "records_normalized": len(records),
        "records_stored": stored_count,
        "errors": errors,
        "duration_s": round(time.monotonic() - started, 1),
    }
