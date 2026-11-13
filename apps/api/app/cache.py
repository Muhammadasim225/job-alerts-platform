"""Versioned Redis cache for public API counts (stats, hubs, match-count).

The scraper outbox worker increments PUBLIC_CACHE_VERSION_KEY whenever listings
change, so cached counts expire immediately without scanning or deleting keys.
Fails open when Redis is unreachable.
"""

import json
import logging
from collections.abc import Callable
from typing import Any

import redis

from shared.events import PUBLIC_CACHE_VERSION_KEY

log = logging.getLogger("api.cache")
DEFAULT_TTL = 300


def cached_json(r: redis.Redis | None, key: str, compute: Callable[[], Any], ttl: int = DEFAULT_TTL) -> Any:
    """Return a cached JSON-serializable value or compute, store, and return it."""
    if r is None:
        return compute()
    try:
        ver = r.get(PUBLIC_CACHE_VERSION_KEY)
        v = ver.decode() if isinstance(ver, bytes) else (ver or "0")
        full_key = f"public:v{v}:{key}"
        raw = r.get(full_key)
        if raw is not None:
            return json.loads(raw)
        value = compute()
        r.setex(full_key, ttl, json.dumps(value, default=str))
        return value
    except Exception as exc:
        log.warning("public cache failed (%s); computing directly", type(exc).__name__)
        return compute()

