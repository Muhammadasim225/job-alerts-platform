"""End-to-end Punjab Police crawl + dedup + normalize + store pipeline."""

from __future__ import annotations

import logging
import time

from common_dedup import mark_done, should_process

import config
from nts.normalizer import save_normalized
from nts.parser import parse_file
from nts.store import store_record
from nts.tables import extract_post_table
from punjab_police.client import download_pp_pdf, fetch_html
from punjab_police.normalizer import normalize_punjab_police_job
from punjab_police.parser import parse_punjab_police_jobs

log = logging.getLogger(__name__)


def crawl_punjab_police(*, include_closed: bool = False) -> dict:
    """Fetch Punjab Police `/punjabpolice-jobs` listings."""
    html_text = fetch_html("punjabpolice-jobs")
    all_rows = parse_punjab_police_jobs(html_text)
    rows = all_rows if include_closed else [r for r in all_rows if r["status"] == "open"]
    return {"total_found": len(all_rows), "rows": rows}


def run_punjab_police_pipeline(*, include_closed: bool = True, force: bool = False, run_ocr: bool = True) -> dict:
    """Scrape Punjab Police, skip unchanged listings via dedup, normalize, and store to Postgres."""
    started = time.monotonic()
    crawl = crawl_punjab_police(include_closed=include_closed)

    stored_count = 0
    skipped_unchanged = 0
    records: list[dict] = []
    errors: list[dict] = []

    for row in crawl["rows"]:
        item_key = f"punjab_police:{row.get('node_id') or row.get('pdf_url') or row.get('description')}"
        fp_payload = {
            "desc": row.get("description"),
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
            table_posts: list[dict] = []
            if row.get("pdf_url"):
                pdf_path = download_pp_pdf(row["pdf_url"])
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
                            log.debug("Punjab Police PDF text parse skipped: %s", exc)
                        try:
                            table_posts = extract_post_table(str(pdf_path))
                        except Exception as exc:
                            log.debug("Punjab Police table extraction skipped: %s", exc)

            record = normalize_punjab_police_job(
                row,
                local_pdf_path=local_path,
                table_posts=table_posts,
                pdf_text=pdf_text,
            )
            save_normalized(record)
            records.append(record)
            res = store_record(record)
            if res is not None:
                stored_count += 1
            mark_done(item_key, fp_payload)
        except Exception as exc:
            log.exception("Failed to process Punjab Police job %s", row.get("description"))
            errors.append({"description": row.get("description"), "error": f"{type(exc).__name__}: {exc}"})

    return {
        "source": "punjab_police",
        "rows_selected": len(crawl["rows"]),
        "rows_total": crawl["total_found"],
        "skipped_unchanged": skipped_unchanged,
        "records_normalized": len(records),
        "records_stored": stored_count,
        "errors": errors,
        "duration_s": round(time.monotonic() - started, 1),
    }
