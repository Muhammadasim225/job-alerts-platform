"""Lightweight Redis-backed dedup helper shared by PPSC, FPSC, SPSC, BPSC, KPPSC & Punjab Police pipelines."""

from __future__ import annotations

import logging
from datetime import UTC, datetime

from nts.common import fingerprint
from nts.dedup import get_redis

log = logging.getLogger(__name__)
_KEY_PREFIX = "scraper:seen:"


def should_process(item_key: str, payload: dict, *, force: bool = False) -> bool:
    """Return True if `item_key` has never been processed or its fingerprint changed."""
    if force:
        return True
    try:
        r = get_redis()
        stored = r.hget(f"{_KEY_PREFIX}{item_key}", "fingerprint")
        return stored != fingerprint(payload)
    except Exception as exc:
        log.debug("Dedup check skipped for %s (%s)", item_key, exc)
        return True


def mark_done(item_key: str, payload: dict) -> None:
    """Persist fingerprint in Redis so unchanged listings are skipped on subsequent runs."""
    try:
        r = get_redis()
        r.hset(
            f"{_KEY_PREFIX}{item_key}",
            mapping={
                "fingerprint": fingerprint(payload),
                "updated_at": datetime.now(UTC).isoformat(),
            },
        )
    except Exception as exc:
        log.debug("Dedup mark_done skipped for %s (%s)", item_key, exc)
