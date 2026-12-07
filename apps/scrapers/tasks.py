"""NTS pipeline: scrape -> dedup -> download -> parse -> normalize.

The same functions run with or without Celery:

    uv run python main.py run            # whole chain in-process, no Celery needed
    celery task `tasks.scrape_nts`       # scheduled by Beat; fans out one task per listing
"""

import json
import logging
import re
import time
from datetime import UTC, datetime

from celery.exceptions import SoftTimeLimitExceeded

import config
from celery_app import app
from nts import dedup
from nts.downloader import download_listing_attachments, listing_files_changed
from nts.normalizer import normalize_listing, save_normalized
from nts.parser import parse_file, save_parsed
from nts.run_spider import crawl_nts
from nts.store import process_events, queue_reminders, store_record
from nts.syllabus import extract_test_syllabus
from nts.tables import extract_post_table, rows_from_tables
from shared.heartbeat import ping

log = logging.getLogger(__name__)

LOCK_KEY = "nts:lock:scrape"
LAST_RUN_KEY = "nts:last_run"


class ScraperBroken(RuntimeError):
    """The site responded but nothing could be extracted - selectors need updating."""


_SYLLABUS_RE = re.compile(r"weightage|syllabus|test\s*pattern|content|outline", re.I)
_SAMPLE_RE = re.compile(r"sample|model[\s_-]?paper|past[\s_-]?paper", re.I)
_OTHER_RE = re.compile(r"answer|result|challan|form\b|instruction|undertaking|affidavit", re.I)


def attachment_role(f: dict) -> str:
    """advert | syllabus | sample_paper | other, from the attachment's name and file name.

    Only adverts are read for posts and facts; syllabi give the test content per post;
    sample papers and forms are kept on disk but never parsed into the record (a sample
    paper once put "SAMPLE PAPER DAE INTERMEDIATE 1" into eligibility)."""
    label = f"{f.get('name') or ''} {f.get('path') or ''}"
    if _SAMPLE_RE.search(label):
        return "sample_paper"
    if _SYLLABUS_RE.search(label):
        return "syllabus"
    if _OTHER_RE.search(label):
        return "other"
    return "advert"


def is_advert_file(f: dict) -> bool:
    return attachment_role(f) == "advert"


def process_listing(listing: dict) -> dict:
    """Download, parse and normalize one listing, then mark it as processed."""
    downloaded, download_errors = download_listing_attachments(listing)
    for f in downloaded:
        f["role"] = attachment_role(f)

    adverts = [f for f in downloaded if f["role"] == "advert"]
    if not adverts and downloaded:
        # A single unlabelled file is the advert, whatever it is called
        adverts = [f for f in downloaded if f["role"] != "sample_paper"][:1]
    syllabus_files = [f for f in downloaded if f["role"] == "syllabus"]

    docs = [parse_file(f["path"]) for f in adverts]
    syllabus_docs = [parse_file(f["path"]) for f in syllabus_files]
    all_docs = docs + syllabus_docs
    parsed_path = save_parsed(listing["listing_id"], all_docs) if all_docs else None
    syllabus = extract_test_syllabus([t for d in syllabus_docs + docs for t in d.tables])

    parsed = [d.to_dict() for d in docs]
    record = normalize_listing(listing, parsed, downloaded, syllabus=syllabus)
    table_sources = [f for f in adverts if not f["path"].lower().endswith((".docx", ".doc"))]
    if record["kind"] in ("job", "admission") and table_sources:
        # Read the advert's positions / programmes table cell by cell. It supplies the
        # posts when the portal has none, and qualification / experience / seat counts
        # (jobs) or eligibility per programme (admissions) either way. Slow OCR, so
        # not for GAT/NAT/TOEIC test listings.
        # Ruled tables: read from the table's own grid lines (exact, cell by cell). The
        # VLM reads tall adverts in strips, which breaks long tables into pieces with
        # shifting columns (ISMO: 1 post instead of 26), so its tables are only the
        # fallback for borderless designs where no grid is found.
        table_posts = [p for f in table_sources for p in extract_post_table(str(config.DATA_DIR / f["path"]))]
        if not table_posts:
            table_posts = rows_from_tables([t for d in docs for t in d.tables])
        if table_posts:
            record = normalize_listing(listing, parsed, downloaded, table_posts=table_posts, syllabus=syllabus)
    record["parsed_text_path"] = parsed_path
    for err in download_errors:
        record["review_reasons"].append(f"download failed: {err['url']} ({err['error']})")
    for url in listing.get("replaced_attachments", []):
        # Same page, new advert file: likely a corrigendum; worth a human look
        record["review_reasons"].append(f"advert file was replaced on the server: {url}")
    record["needs_review"] = bool(record["review_reasons"])
    record["is_new"] = not dedup.was_seen_before(listing["listing_id"])
    out = save_normalized(record)
    # Raises on a DB error: the listing then stays unmarked and is retried next run
    stored = store_record(record)
    if stored and stored.get("events"):
        _kick_outbox()  # alerts and page refresh now, not at the next minute tick

    if download_errors:
        # Leave it unmarked so the next run retries the missing file (a Word file
        # once failed only because .docx was not an accepted type yet).
        log.warning("Not marking %s processed: %d attachment(s) failed", listing["listing_id"], len(download_errors))
    else:
        dedup.mark_processed(listing)
    log.info(
        "Processed %s: kind=%s vacancies=%d last_date=%s review=%s",
        listing["listing_id"],
        record["kind"],
        len(record["vacancies"]),
        record["last_date"],
        record["needs_review"],
    )
    return {
        "listing_id": listing["listing_id"],
        "kind": record["kind"],
        "vacancies": len(record["vacancies"]),
        "is_new": record["is_new"],
        "needs_review": record["needs_review"],
        "output": out,
        "db": stored,
        "events": (stored or {}).get("events", []),
    }


def run_nts_pipeline(dispatch=None, force: bool = False, include_closed_details: bool = True) -> dict:
    """Scrape NTS and process every new/changed open listing.

    dispatch: None processes listings in this process; otherwise a callable that
              receives each listing (used by Celery to queue one task per listing).
    force:    re-process listings even if their fingerprint is unchanged.
    """
    started = time.monotonic()
    started_at = datetime.now(UTC)
    run_id = started_at.strftime("%Y%m%dT%H%M%SZ")
    feed = config.RUNS_DIR / f"{run_id}_listings.jsonl"

    items, stats = crawl_nts(feed, include_closed_details=include_closed_details)
    summary: dict = {
        "run_id": run_id,
        "started_at": started_at.isoformat(),
        "listings_total": len(items),
        "open": sum(1 for i in items if i["status"] == "open"),
        "closed": sum(1 for i in items if i["status"] == "closed"),
        "detail_failures": sum(1 for i in items if i.get("detail_error")),
        "unchanged": 0,
        "in_flight": 0,
        "files_replaced": [],
        "processed": [],
        "dispatched": [],
        "errors": [],
        "http_errors": {k: v for k, v in stats.items() if "response_status_count" in k and not k.endswith("/200")},
    }

    if not items:
        summary["errors"].append("spider returned 0 listings")
        _write_run_log(summary, started)
        raise ScraperBroken(f"NTS spider returned no listings (run {run_id}); check selectors in nts/spider.py")

    for listing in items:
        if listing["status"] != "open":
            dedup.update_status(listing)
            if not listing.get("detail"):
                continue  # closed and its page is gone / not fetched: nothing to add
        if listing.get("detail_error"):
            # Don't mark it seen - try again next run
            summary["errors"].append({"listing_id": listing["listing_id"], "error": listing["detail_error"]})
            continue
        if not force and not dedup.is_new_or_changed(listing):
            # The page is the same, but NTS sometimes replaces the advert file under
            # the same URL (corrigendum, extended date, extra posts).
            replaced = listing_files_changed(listing)
            if not replaced:
                summary["unchanged"] += 1
                continue
            listing["replaced_attachments"] = replaced
            summary["files_replaced"].append(listing["listing_id"])
        if not dedup.claim(listing):
            # An overlapping run already queued this exact version
            summary["in_flight"] += 1
            continue

        if dispatch is not None:
            dispatch(listing)
            summary["dispatched"].append(listing["listing_id"])
            continue
        try:
            summary["processed"].append(process_listing(listing))
        except Exception as exc:
            log.exception("Failed to process %s", listing["listing_id"])
            summary["errors"].append({"listing_id": listing["listing_id"], "error": f"{type(exc).__name__}: {exc}"})
        finally:
            dedup.release_claim(listing)

    _write_run_log(summary, started)
    return summary


def _write_run_log(summary: dict, started: float) -> None:
    summary["duration_s"] = round(time.monotonic() - started, 1)
    summary["finished_at"] = datetime.now(UTC).isoformat()
    config.RUNS_DIR.mkdir(parents=True, exist_ok=True)
    (config.RUNS_DIR / f"{summary['run_id']}.json").write_text(json.dumps(summary, indent=2, default=str), encoding="utf8")
    try:
        dedup.get_redis().set(LAST_RUN_KEY, json.dumps(summary, default=str))
    except Exception:
        log.warning("Could not store last run summary in Redis", exc_info=True)
    log.info(
        "NTS run %s: %d listings (%d open), %d processed, %d dispatched, %d unchanged, %d errors in %ss",
        summary["run_id"],
        summary["listings_total"],
        summary["open"],
        len(summary["processed"]),
        len(summary["dispatched"]),
        summary["unchanged"],
        len(summary["errors"]),
        summary["duration_s"],
    )


# --- Celery tasks ------------------------------------------------------------


@app.task(
    name="tasks.scrape_nts",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(ScraperBroken, SoftTimeLimitExceeded),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_nts(self, force: bool = False) -> dict:
    lock = dedup.get_redis().lock(LOCK_KEY, timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous NTS scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_nts_pipeline(dispatch=lambda listing: process_nts_listing.delay(listing), force=force)
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass




@app.task(
    name="tasks.process_nts_listing",
    autoretry_for=(Exception,),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=30,
    retry_backoff_max=600,
    max_retries=4,
)
def process_nts_listing(listing: dict) -> dict:
    # A redelivered task (worker restart, acks_late) for a version that is already done
    if not listing.get("replaced_attachments") and not dedup.is_new_or_changed(listing):
        dedup.release_claim(listing)
        return {"listing_id": listing["listing_id"], "skipped": "already processed"}
    result = process_listing(listing)
    dedup.release_claim(listing)
    return result


@app.task(name="tasks.queue_deadline_reminders")
def queue_deadline_reminders_task(days_before: int = 2) -> int:
    """Daily: reminders for listings closing within N days (PKT), for alerted and
    saved listings; one per user, listing and last date."""
    try:
        n = queue_reminders(days_before)
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_REMINDERS, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    log.info("Queued %d deadline reminder(s)", n)
    ping(config.HEALTHCHECK_URL_REMINDERS, message=f"queued={n}")
    return n


@app.task(name="tasks.process_listing_events", ignore_result=True)
def process_listing_events() -> dict:
    """Every minute (and right after a store): run the listing_events outbox."""
    try:
        result = process_events()
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_OUTBOX, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    if result["processed"] or result["failed"]:
        log.info("Outbox: %(processed)d processed, %(failed)d failed", result)
    ping(config.HEALTHCHECK_URL_OUTBOX, ok=not result["failed"], message=json.dumps(result))
    return result


def _kick_outbox() -> None:
    try:
        process_listing_events.delay()
    except Exception:  # the minute tick picks the events up anyway
        log.warning("Could not enqueue the outbox run; the scheduled run will process the events")


def cleanup_old_runs(retention_days: int, keep_latest: int = 5) -> int:
    """Delete run summaries and scrape feeds older than retention_days, always keeping
    the newest few (main.py process reads the latest feed). Returns files deleted."""
    cutoff = time.time() - retention_days * 86400
    files = sorted(config.RUNS_DIR.glob("*"), key=lambda p: p.stat().st_mtime, reverse=True)
    deleted = 0
    for path in files[keep_latest:]:
        if path.is_file() and path.stat().st_mtime < cutoff:
            path.unlink()
            deleted += 1
    return deleted


@app.task(name="tasks.housekeeping")
def housekeeping() -> dict:
    """Daily: keep disk usage flat (raw snapshots and attachments are kept; they are
    deduplicated by content and are the debugging record of each listing)."""
    deleted = cleanup_old_runs(config.RETENTION_DAYS)
    log.info("Housekeeping: deleted %d old run file(s)", deleted)
    return {"deleted_run_files": deleted}


@app.task(
    name="tasks.scrape_ppsc",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_ppsc(self, include_details: bool = True) -> dict:
    """Daily PPSC scrape: Jobs.aspx (+ PostApplied details), WrittenResults, FinalResults, ExamsSchedules."""
    from ppsc.pipeline import run_ppsc_pipeline

    lock = dedup.get_redis().lock("ppsc:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous PPSC scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_ppsc_pipeline(include_details=include_details)
        if summary.get("jobs_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass




@app.task(
    name="tasks.scrape_fpsc",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_fpsc(self, results_limit: int = 50) -> dict:
    """Daily FPSC scrape: GR Consolidated Advertisements (per-case), CSS, Merit Lists & Schedules."""
    from fpsc.pipeline import run_fpsc_pipeline

    lock = dedup.get_redis().lock("fpsc:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous FPSC scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_fpsc_pipeline(results_limit=results_limit)
        if summary.get("cases_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass




@app.task(
    name="tasks.scrape_spsc",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_spsc(self, results_limit: int = 50) -> dict:
    """Daily SPSC scrape: Open Advertisements (+ optional OCR), Written Results & Interview Results."""
    from spsc.pipeline import run_spsc_pipeline

    lock = dedup.get_redis().lock("spsc:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous SPSC scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_spsc_pipeline(results_limit=results_limit)
        if summary.get("records_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass




@app.task(
    name="tasks.scrape_bpsc",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_bpsc(self, results_limit: int = 50) -> dict:
    """Daily BPSC scrape: Advertisements, Exam Schedules, Interviews, Results & Syllabi."""
    from bpsc.pipeline import run_bpsc_pipeline

    lock = dedup.get_redis().lock("bpsc:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous BPSC scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_bpsc_pipeline(results_limit=results_limit)
        if summary.get("records_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass




@app.task(
    name="tasks.scrape_kppsc",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_kppsc(self, results_limit: int = 50) -> dict:
    """Daily KPPSC scrape: Advertisement posts, CBT/Interview Schedules & Test Results."""
    from kppsc.pipeline import run_kppsc_pipeline

    lock = dedup.get_redis().lock("kppsc:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous KPPSC scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_kppsc_pipeline(results_limit=results_limit)
        if summary.get("records_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass




def verify_and_close_expiring_listings() -> dict:
    """Re-check official portals for listings at/past `last_date` before closing them, so date extensions are caught."""
    if not config.DATABASE_URL:
        return {"skipped": "no database"}

    from sqlalchemy import select
    from shared.db import session_scope
    from shared.matching import PKT
    from shared.models import Listing

    today_pkt = datetime.now(PKT).date()
    with session_scope(config.DATABASE_URL) as session:
        expiring_sources = sorted(
            set(
                session.scalars(
                    select(Listing.source).where(
                        Listing.status == "open",
                        Listing.last_date.is_not(None),
                        Listing.last_date <= today_pkt,
                    )
                ).all()
            )
        )

    rechecked: dict[str, dict] = {}
    for src in expiring_sources:
        try:
            if src == "nts":
                rechecked[src] = run_nts_pipeline(include_closed_details=False)
            elif src == "ppsc":
                from ppsc.pipeline import run_ppsc_pipeline
                rechecked[src] = run_ppsc_pipeline(include_details=False)
            elif src == "fpsc":
                from fpsc.pipeline import run_fpsc_pipeline
                rechecked[src] = run_fpsc_pipeline()
            elif src == "spsc":
                from spsc.pipeline import run_spsc_pipeline
                rechecked[src] = run_spsc_pipeline(run_ocr=False)
            elif src == "bpsc":
                from bpsc.pipeline import run_bpsc_pipeline
                rechecked[src] = run_bpsc_pipeline()
            elif src == "kppsc":
                from kppsc.pipeline import run_kppsc_pipeline
                rechecked[src] = run_kppsc_pipeline()
            elif src == "punjab_police":
                from punjab_police.pipeline import run_punjab_police_pipeline
                rechecked[src] = run_punjab_police_pipeline(run_ocr=False)
            elif src == "nadra":
                from nadra.pipeline import run_nadra_pipeline
                rechecked[src] = run_nadra_pipeline(download_pdfs=False)
            elif src == "mod":
                from mod.pipeline import run_mod_pipeline
                rechecked[src] = run_mod_pipeline(run_ocr=False)
            elif src in ("fia", "npftas"):
                from fia.pipeline import run_fia_pipeline
                rechecked[src] = run_fia_pipeline(run_ocr=False)
            elif src == "aiou":
                from aiou.pipeline import run_aiou_pipeline
                rechecked[src] = run_aiou_pipeline(run_ocr=False)
        except Exception as exc:
            log.warning("Expiry re-check failed for %s: %s", src, exc)
            rechecked[src] = {"error": f"{type(exc).__name__}: {exc}"}

    failed_sources = {src for src, res in rechecked.items() if "error" in res}
    closed_ids: list[int] = []
    recheck_ids: list[int] = []
    now_utc = datetime.now(UTC)
    with session_scope(config.DATABASE_URL) as session:
        if failed_sources:
            # Never mark listings closed when their official portal failed to respond;
            # flag them for recheck instead.
            failing_rows = session.scalars(
                select(Listing).where(
                    Listing.status == "open",
                    Listing.source.in_(failed_sources),
                    Listing.last_date.is_not(None),
                    Listing.last_date <= today_pkt,
                )
            ).all()
            for row in failing_rows:
                row.needs_recheck = True
                row.verification_status = "needs_recheck"
                recheck_ids.append(row.id)
            if recheck_ids:
                log.warning(
                    "Flagged %d listings as needs_recheck because sources failed: %s",
                    len(recheck_ids),
                    sorted(failed_sources),
                )

        stale_q = select(Listing).where(
            Listing.status == "open",
            Listing.last_date.is_not(None),
            Listing.last_date < today_pkt,
        )
        if failed_sources:
            stale_q = stale_q.where(Listing.source.notin_(failed_sources))
        stale = session.scalars(stale_q).all()
        for row in stale:
            row.status = "closed"
            row.needs_recheck = False
            row.verification_status = "verified"
            row.last_verified_at = now_utc
            closed_ids.append(row.id)

    if closed_ids or expiring_sources:
        _kick_outbox()

    return {
        "today_pkt": today_pkt.isoformat(),
        "sources_rechecked": expiring_sources,
        "failed_sources": sorted(failed_sources),
        "needs_recheck_count": len(recheck_ids),
        "closed_count": len(closed_ids),
    }


@app.task(name="tasks.verify_expiring_listings")
def verify_expiring_listings() -> dict:
    """Midnight PKT task: re-verify expiring listings on official portals before marking them closed."""
    lock = dedup.get_redis().lock("scrapers:lock:verify_expiring", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        return {"skipped": "locked"}
    try:
        return verify_and_close_expiring_listings()
    finally:
        try:
            lock.release()
        except Exception:
            pass


@app.task(
    name="tasks.scrape_punjab_police",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_punjab_police(self, force: bool = False) -> dict:
    """Daily Punjab Police scrape: `/punjabpolice-jobs` with Redis dedup."""
    from punjab_police.pipeline import run_punjab_police_pipeline

    lock = dedup.get_redis().lock("punjab_police:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous Punjab Police scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_punjab_police_pipeline(force=force)
        if summary.get("records_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass




@app.task(
    name="tasks.scrape_nadra",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=2,
)
def scrape_nadra(self, force: bool = False) -> dict:
    """Daily NADRA Careers scrape via isolated Playwright session with Redis dedup."""
    from nadra.client import NadraBlockedError
    from nadra.pipeline import run_nadra_pipeline

    lock = dedup.get_redis().lock("nadra:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous NADRA scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_nadra_pipeline(force=force)
        if summary.get("records_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except NadraBlockedError as exc:
        log.warning("NADRA scrape blocked by access/bot gate (not retrying): %s", exc)
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"NadraBlockedError: {exc}")
        return {"source": "nadra", "blocked": True, "error": str(exc)}
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass




@app.task(
    name="tasks.scrape_mod",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_mod(self, force: bool = False) -> dict:
    """Daily Ministry of Defence scrape: `/Jobs` with Redis dedup."""
    from mod.pipeline import run_mod_pipeline

    lock = dedup.get_redis().lock("mod:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous MoD scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_mod_pipeline(force=force)
        if summary.get("records_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass




@app.task(
    name="tasks.scrape_fia",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_fia(self, force: bool = False) -> dict:
    """Daily FIA + NPFTAS + NJP FIA scrape with Redis dedup."""
    from fia.pipeline import run_fia_pipeline

    lock = dedup.get_redis().lock("fia:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous FIA scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_fia_pipeline(force=force)
        if summary.get("records_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass


@app.task(
    name="tasks.scrape_aiou",
    bind=True,
    autoretry_for=(RuntimeError, OSError),
    dont_autoretry_for=(SoftTimeLimitExceeded,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
)
def scrape_aiou(self, force: bool = False) -> dict:
    """Daily AIOU official-source scrape (`careers.aiou.edu.pk` + `aiou.edu.pk/jobs`)."""
    from aiou.pipeline import run_aiou_pipeline

    lock = dedup.get_redis().lock("aiou:lock:scrape", timeout=60 * 30, blocking=False)
    if not lock.acquire():
        log.info("Previous AIOU scrape still running; skipping")
        return {"skipped": "locked"}
    try:
        summary = run_aiou_pipeline(force=force)
        if summary.get("records_stored"):
            _kick_outbox()
        ping(config.HEALTHCHECK_URL_SCRAPE, message=json.dumps(summary, default=str)[:2000])
        return summary
    except Exception as exc:
        ping(config.HEALTHCHECK_URL_SCRAPE, ok=False, message=f"{type(exc).__name__}: {exc}")
        raise
    finally:
        try:
            lock.release()
        except Exception:
            pass

