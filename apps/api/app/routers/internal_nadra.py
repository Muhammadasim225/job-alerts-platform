"""Internal desktop-sync ingest endpoint for NADRA Careers (`POST /v1/internal/nadra/sync`)."""

from __future__ import annotations

from datetime import datetime
from typing import Literal

import redis
from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app import auth
from app.deps import DB, INTERNAL
from shared.nadra_sync import NadraSyncEnvelope, ingest_nadra_sync

router = APIRouter(prefix="/v1/internal/nadra", tags=["internal"], dependencies=INTERNAL)

MAX_SYNC_BYTES = 2 * 1024 * 1024  # 2 MB cap per §7.4
OPERATOR_COOLDOWN_SECONDS = 10 * 60  # 1 sync per operator per 10 minutes


class NadraSyncBody(BaseModel):
    schema_version: Literal[1] = 1
    run_id: str = Field(min_length=3, max_length=120)
    operator_id: str = Field(min_length=1, max_length=80)
    source_portal: str = "https://careers.nadra.gov.pk/JobListing"
    started_at: datetime
    finished_at: datetime
    listings: list[dict] = Field(default_factory=list, max_length=200)
    listings_closed: list[str] = Field(default_factory=list, max_length=200)


@router.post("/sync")
async def sync_nadra_listings(
    request: Request,
    payload: NadraSyncBody,
    db: Session = DB,
    r: redis.Redis | None = Depends(auth.get_redis),
):
    """Ingest verified NADRA listings exported by an operator's desktop Chrome session."""
    body = await request.body()
    if len(body) > MAX_SYNC_BYTES:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "Sync payload exceeds 2 MB limit")

    if r is not None:
        rl_key = f"nadra:sync:rl:{payload.operator_id.lower()}"
        try:
            acquired = r.set(rl_key, payload.run_id, ex=OPERATOR_COOLDOWN_SECONDS, nx=True)
            if not acquired:
                raise HTTPException(
                    status.HTTP_429_TOO_MANY_REQUESTS,
                    f"Operator '{payload.operator_id}' must wait 10 minutes between sync runs",
                )
        except HTTPException:
            raise
        except Exception:
            pass  # fail open on Redis error

    envelope = NadraSyncEnvelope(
        schema_version=payload.schema_version,
        run_id=payload.run_id,
        operator_id=payload.operator_id,
        source_portal=payload.source_portal,
        started_at=payload.started_at,
        finished_at=payload.finished_at,
        listings=payload.listings,
        listings_closed=payload.listings_closed,
    )
    result = ingest_nadra_sync(db, envelope)
    db.commit()
    return result
