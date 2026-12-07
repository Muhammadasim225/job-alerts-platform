"""End-to-end FIA + NPFTAS + NJP FIA crawl -> dedup -> normalize -> store pipeline."""

from __future__ import annotations

import logging
import time

from common_dedup import mark_done, should_process

import config
from fia.client import (
    FIA_CAREERS_URL,
    NJP_SEARCH_URL,
    NPFTAS_BASE_URL,
    download_fia_pdf,
    fetch_html,
)
from fia.normalizer import normalize_fia_item
from fia.parser import (
    parse_fia_careers,
    parse_njp_detail,
    parse_njp_search,
    parse_npftas_detail,
    parse_npftas_home,
)
from nts.normalizer import save_normalized
from nts.parser import parse_file
from nts.store import store_record

log = logging.getLogger(__name__)


def crawl_fia(
    *,
    include_closed: bool = True,
    include_npftas: bool = True,
    include_njp: bool = True,
) -> dict:
    """Crawl FIA official careers, NPFTAS projects, and NJP FIA listings."""
    items: list[dict] = []
    channel_errors: list[dict] = []

    # 1. FIA Official Careers (fia.gov.pk/careers)
    try:
        items.extend(parse_fia_careers(fetch_html(FIA_CAREERS_URL)))
    except Exception as exc:
        log.warning("FIA careers crawl failed: %s", exc)
        channel_errors.append({"channel": "fia_careers", "error": f"{type(exc).__name__}: {exc}"})

    # 2. NPFTAS (npftas.pk)
    if include_npftas:
        try:
            proj_stubs = parse_npftas_home(fetch_html(NPFTAS_BASE_URL))
            for stub in proj_stubs:
                try:
                    det_html = fetch_html(stub["detail_url"])
                    items.append(parse_npftas_detail(det_html, stub))
                except Exception as exc:
                    log.warning("NPFTAS detail failed %s: %s", stub.get("detail_url"), exc)
        except Exception as exc:
            log.warning("NPFTAS crawl failed: %s", exc)
            channel_errors.append({"channel": "npftas", "error": f"{type(exc).__name__}: {exc}"})

    # 3. NJP FIA (njp.gov.pk/jobs/live?search=FIA)
    if include_njp:
        try:
            stubs = parse_njp_search(fetch_html(NJP_SEARCH_URL))
            for stub in stubs[:15]:
                try:
                    det_html = fetch_html(stub["detail_url"])
                    parsed = parse_njp_detail(det_html, stub)
                    if parsed is not None:
                        items.append(parsed)
                except Exception as exc:
                    log.warning("NJP detail failed %s: %s", stub.get("detail_url"), exc)
        except Exception as exc:
            log.warning("NJP FIA crawl failed: %s", exc)
            channel_errors.append({"channel": "njp_fia", "error": f"{type(exc).__name__}: {exc}"})

    selected = items if include_closed else [i for i in items if i.get("status") == "open"]
    return {"total_found": len(items), "rows": selected, "channel_errors": channel_errors}


def run_fia_pipeline(
    *,
    include_closed: bool = True,
    force: bool = False,
    run_ocr: bool = True,
) -> dict:
    """Scrape FIA + NPFTAS + NJP FIA, dedup via Redis, parse PDFs, normalize, and store."""
    started = time.monotonic()
    crawl = crawl_fia(include_closed=include_closed)

    stored_count = 0
    skipped_unchanged = 0
    records: list[dict] = []
    errors: list[dict] = list(crawl.get("channel_errors") or [])

    for item in crawl["rows"]:
        item_key = (
            f"fia:{item['channel']}:{item.get('project_id') or item.get('job_id') or item.get('detail_url') or item.get('url')}"
        )
        fp_payload = {
            "title": item.get("title"),
            "last_date": item.get("last_date"),
            "status": item.get("status"),
            "pdf_url": item.get("pdf_url"),
        }
        if not should_process(item_key, fp_payload, force=force):
            skipped_unchanged += 1
            continue

        try:
            local_path: str | None = None
            pdf_text: str | None = None
            if item.get("pdf_url"):
                pdf_path = download_fia_pdf(item["pdf_url"])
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
                            log.debug("FIA PDF text parse skipped: %s", exc)

            record = normalize_fia_item(item, local_pdf_path=local_path, pdf_text=pdf_text)
            save_normalized(record)
            records.append(record)
            res = store_record(record)
            if res is not None:
                stored_count += 1
            mark_done(item_key, fp_payload)
        except Exception as exc:
            log.exception("Failed processing FIA item %s", item.get("title"))
            errors.append({"title": item.get("title"), "error": f"{type(exc).__name__}: {exc}"})

    return {
        "source": "fia",
        "rows_selected": len(crawl["rows"]),
        "rows_total": crawl["total_found"],
        "skipped_unchanged": skipped_unchanged,
        "records_normalized": len(records),
        "records_stored": stored_count,
        "errors": errors,
        "duration_s": round(time.monotonic() - started, 1),
    }
