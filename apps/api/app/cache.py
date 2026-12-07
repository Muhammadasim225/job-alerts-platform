"""Versioned Redis cache for public API counts (stats, hubs, match-count).

The scraper outbox worker increments PUBLIC_CACHE_VERSION_KEY whenever listings
change, so cached counts expire immediately without scanning or deleting keys.
Fails open when Redis is unreachable.
"""

import json
import logging
from collections.abc import Callable
from datetime import datetime
from typing import Any

import redis

from shared.events import PUBLIC_CACHE_VERSION_KEY
from shared.matching import PKT

log = logging.getLogger("api.cache")
DEFAULT_TTL = 300


def cached_json(r: redis.Redis | None, key: str, compute: Callable[[], Any], ttl: int = DEFAULT_TTL) -> Any:
    """Return a cached JSON-serializable value or compute, store, and return it."""
    if r is None:
        return compute()
    try:
        ver = r.get(PUBLIC_CACHE_VERSION_KEY)
        v = ver.decode() if isinstance(ver, bytes) else (ver or "0")
        pkt_today = datetime.now(PKT).date().isoformat()
        full_key = f"public:{pkt_today}:v{v}:{key}"
        raw = r.get(full_key)
        if raw is not None:
            return json.loads(raw)
        # Single-flight lock to prevent cache stampedes on popular keys
        lock = r.lock(f"lock:{full_key}", timeout=10, blocking_timeout=2)
        acquired = lock.acquire(blocking=True)
        try:
            if acquired:
                raw = r.get(full_key)
                if raw is not None:
                    return json.loads(raw)
            value = compute()
            r.setex(full_key, ttl, json.dumps(value, default=str))
            return value
        finally:
            if acquired:
                try:
                    lock.release()
                except Exception:
                    pass
    except Exception as exc:
        log.warning("public cache failed (%s); computing directly", type(exc).__name__)
        return compute()

