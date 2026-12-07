"""End-to-end NADRA Careers crawl -> dedup -> normalize -> store pipeline."""

from __future__ import annotations

import logging
import time
from contextlib import nullcontext

from common_dedup import mark_done, should_process

import config
from nadra.client import open_nadra_session
from nadra.normalizer import normalize_nadra_job, stable_nadra_listing_id
from nadra.parser import parse_nadra_cards, parse_nadra_detail
from nts.normalizer import save_normalized
from nts.store import store_record

log = logging.getLogger(__name__)


def crawl_nadra(
    *,
    include_closed: bool = False,
    max_pages: int = 10,
    session=None,
) -> dict:
    """Crawl `https://careers.nadra.gov.pk/JobListing` via isolated Playwright session."""
    cm = nullcontext(session) if session is not None else open_nadra_session()
    all_cards: list[dict] = []
    with cm as s:
        s.open_listing_shell(status="")
        for page_no in range(max_pages):
            cards_html = s.fetch_jobs_page(page_no=page_no, count=25, status="")
            if not cards_html or not cards_html.strip():
                break
            parsed = parse_nadra_cards(cards_html)
            if not parsed:
                break
            all_cards.extend(parsed)
            if len(parsed) < 25:
                break

    selected = all_cards if include_closed else [c for c in all_cards if c["status"] == "open"]
    return {"total_found": len(all_cards), "rows": selected}


def run_nadra_pipeline(
    *,
    include_closed: bool = False,
    force: bool = False,
    download_pdfs: bool = True,
    max_pages: int = 10,
    session=None,
) -> dict:
    """Scrape NADRA, dedup via Redis, fetch details/PDFs, normalize, and store to Postgres."""
    started = time.monotonic()
    cm = nullcontext(session) if session is not None else open_nadra_session()

    stored_count = 0
    skipped_unchanged = 0
    records: list[dict] = []
    errors: list[dict] = []

    with cm as s:
        crawl = crawl_nadra(include_closed=include_closed, max_pages=max_pages, session=s)

        for card in crawl["rows"]:
            listing_id = stable_nadra_listing_id(
                card["title"],
                card.get("open_date"),
                card.get("last_date"),
                card.get("location_raw") or "",
            )
            item_key = f"nadra:{listing_id}"
            fp_payload = {
                "title": card.get("title"),
                "open_date": card.get("open_date"),
                "last_date": card.get("last_date"),
                "status": card.get("status"),
                "location": card.get("location_raw"),
            }
            if not should_process(item_key, fp_payload, force=force):
                skipped_unchanged += 1
                continue

            try:
                detail_html = s.fetch_detail_html(card["detail_url"])
                detail = parse_nadra_detail(detail_html)

                local_paths: list[str | None] = []
                if download_pdfs:
                    for pdf_url in detail.get("pdf_urls") or []:
                        pdf_path = s.download_pdf(pdf_url)
                        if pdf_path:
                            try:
                                local_paths.append(str(pdf_path.relative_to(config.DATA_DIR)))
                            except ValueError:
                                local_paths.append(str(pdf_path))
                        else:
                            local_paths.append(None)

                record = normalize_nadra_job(card, detail, local_pdf_paths=local_paths)
                save_normalized(record)
                records.append(record)
                res = store_record(record)
                if res is not None:
                    stored_count += 1
                mark_done(item_key, fp_payload)
            except Exception as exc:
                log.exception("Failed processing NADRA job %s", card.get("title"))
                errors.append({"title": card.get("title"), "error": f"{type(exc).__name__}: {exc}"})

    return {
        "source": "nadra",
        "rows_selected": len(crawl["rows"]),
        "rows_total": crawl["total_found"],
        "skipped_unchanged": skipped_unchanged,
        "records_normalized": len(records),
        "records_stored": stored_count,
        "errors": errors,
        "duration_s": round(time.monotonic() - started, 1),
    }
