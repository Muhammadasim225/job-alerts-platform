"""End-to-end AIOU official-source crawl -> dedup -> normalize -> store pipeline."""

from __future__ import annotations

import logging
import time

from common_dedup import mark_done, should_process

import config
from aiou.client import (
    download_aiou_attachment,
    fetch_noticeboard_html,
    fetch_portal_detail_html,
    fetch_portal_listing_html,
)
from aiou.normalizer import normalize_aiou_noticeboard_job, normalize_aiou_portal_job
from aiou.parser import parse_noticeboard_jobs, parse_portal_detail, parse_portal_jobs
from nts.normalizer import save_normalized
from nts.parser import parse_file
from nts.store import store_record

log = logging.getLogger(__name__)


def crawl_aiou(*, include_closed: bool = True, max_archive_items: int | None = None) -> dict:
    """Poll both AIOU official sources: `careers.aiou.edu.pk/JobListing` and `aiou.edu.pk/jobs`."""
    channel_errors: list[dict] = []
    portal_rows: list[dict] = []
    noticeboard_rows: list[dict] = []

    try:
        portal_html = fetch_portal_listing_html()
        portal_rows = parse_portal_jobs(portal_html)
        for row in portal_rows:
            if row.get("detail_url"):
                try:
                    detail_html = fetch_portal_detail_html(row["detail_url"])
                    row["detail"] = parse_portal_detail(detail_html, detail_url=row["detail_url"])
                except Exception as exc:
                    log.debug("AIOU portal detail fetch failed (%s): %s", row["detail_url"], exc)
    except Exception as exc:
        log.warning("AIOU portal poll failed: %s", exc)
        channel_errors.append({"channel": "portal", "error": f"{type(exc).__name__}: {exc}"})

    try:
        nb_html = fetch_noticeboard_html()
        noticeboard_rows = parse_noticeboard_jobs(nb_html)
        if max_archive_items is not None:
            noticeboard_rows = noticeboard_rows[:max_archive_items]
    except Exception as exc:
        log.warning("AIOU noticeboard poll failed: %s", exc)
        channel_errors.append({"channel": "noticeboard", "error": f"{type(exc).__name__}: {exc}"})

    all_rows = portal_rows + noticeboard_rows
    if not include_closed:
        # Noticeboard status depends on file date/PDF text, so keep recent items for pipeline filtering
        all_rows = [r for r in all_rows if r.get("status", "open") == "open"]

    return {
        "portal_total": len(portal_rows),
        "noticeboard_total": len(noticeboard_rows),
        "total_found": len(portal_rows) + len(noticeboard_rows),
        "rows": all_rows,
        "channel_errors": channel_errors,
    }


def run_aiou_pipeline(
    *,
    include_closed: bool = True,
    force: bool = False,
    run_ocr: bool = True,
    max_archive_items: int | None = None,
) -> dict:
    """Scrape AIOU portal + `/jobs` archive, dedup via Redis, parse PDFs, normalize, and store."""
    started = time.monotonic()
    crawl = crawl_aiou(include_closed=include_closed, max_archive_items=max_archive_items)

    stored_count = 0
    skipped_unchanged = 0
    records: list[dict] = []
    errors: list[dict] = []

    for row in crawl["rows"]:
        channel = row.get("channel")
        if channel == "portal":
            item_key = f"aiou:portal:{row.get('detail_id') or row.get('detail_url') or row.get('title')}"
            fp_payload = {
                "title": row.get("title"),
                "pay_scale": row.get("pay_scale"),
                "status": row.get("status"),
                "apply_before": (row.get("detail") or {}).get("apply_before"),
            }
        else:
            item_key = f"aiou:file:{row.get('file_url')}"
            fp_payload = {
                "title": row.get("title"),
                "file_url": row.get("file_url"),
                "posted_folder_ym": row.get("posted_folder_ym"),
            }

        if not should_process(item_key, fp_payload, force=force):
            skipped_unchanged += 1
            continue

        try:
            if channel == "portal":
                record = normalize_aiou_portal_job(row, detail=row.get("detail"))
            else:
                local_path: str | None = None
                file_text: str | None = None
                ext = (row.get("file_ext") or "").lower()
                should_download = ext == "pdf" or (run_ocr and ext in ("jpg", "jpeg", "png"))
                if should_download and row.get("file_url"):
                    dl_path = download_aiou_attachment(row["file_url"])
                    if dl_path:
                        try:
                            local_path = str(dl_path.relative_to(config.DATA_DIR))
                        except ValueError:
                            local_path = str(dl_path)
                        if ext == "pdf" or run_ocr:
                            try:
                                parsed = parse_file(dl_path)
                                file_text = parsed.text or None
                            except Exception as exc:
                                log.debug("AIOU attachment parse skipped (%s): %s", dl_path.name, exc)

                record = normalize_aiou_noticeboard_job(
                    row,
                    local_file_path=local_path,
                    file_text=file_text,
                )

            if not include_closed and record.get("status") != "open":
                mark_done(item_key, fp_payload)
                continue

            save_normalized(record)
            records.append(record)
            res = store_record(record)
            if res is not None:
                stored_count += 1
            mark_done(item_key, fp_payload)
        except Exception as exc:
            log.exception("Failed processing AIOU item %s", row.get("title"))
            errors.append({"title": row.get("title"), "error": f"{type(exc).__name__}: {exc}"})

    return {
        "source": "aiou",
        "portal_total": crawl["portal_total"],
        "noticeboard_total": crawl["noticeboard_total"],
        "rows_selected": len(crawl["rows"]),
        "rows_total": crawl["total_found"],
        "skipped_unchanged": skipped_unchanged,
        "records_normalized": len(records),
        "records_stored": stored_count,
        "errors": errors,
        "channel_errors": crawl["channel_errors"],
        "duration_s": round(time.monotonic() - started, 1),
    }
