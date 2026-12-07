"""deadline history evidence, verification status, and listing_versions

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2026-12-05 17:20:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "b2c3d4e5f6a7"
down_revision: str | Sequence[str] | None = "a1b2c3d4e5f6"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("listings", sa.Column("original_last_date", sa.Date(), nullable=True))
    op.add_column("listings", sa.Column("extension_count", sa.Integer(), nullable=False, server_default="0"))
    op.add_column(
        "listings",
        sa.Column("verification_status", sa.String(24), nullable=False, server_default="verified"),
    )
    op.add_column("listings", sa.Column("needs_recheck", sa.Boolean(), nullable=False, server_default="false"))
    op.add_column("listings", sa.Column("last_verified_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("listings", sa.Column("evidence_hash", sa.String(64), nullable=True))

    op.create_index("ix_listings_needs_recheck", "listings", ["needs_recheck"])
    op.create_index("ix_listings_evidence_hash", "listings", ["evidence_hash"])

    # Preserve existing records: backfill original_last_date from current last_date
    op.execute("UPDATE listings SET original_last_date = last_date WHERE original_last_date IS NULL AND last_date IS NOT NULL")

    op.add_column(
        "deadline_changes",
        sa.Column("change_type", sa.String(24), nullable=False, server_default="changed"),
    )
    op.add_column("deadline_changes", sa.Column("evidence_url", sa.Text(), nullable=True))
    op.add_column("deadline_changes", sa.Column("evidence_hash", sa.String(64), nullable=True))

    op.create_table(
        "listing_versions",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("listing_id", sa.Integer(), nullable=False),
        sa.Column("version_number", sa.Integer(), nullable=False),
        sa.Column("evidence_hash", sa.String(64), nullable=False),
        sa.Column("changed_fields", postgresql.ARRAY(sa.String()), nullable=False, server_default="{}"),
        sa.Column("snapshot", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default="{}"),
        sa.Column("source_url", sa.Text(), nullable=True),
        sa.Column("detected_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["listing_id"], ["listings.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("listing_id", "version_number", name="uq_listing_version_number"),
    )
    op.create_index("ix_listing_versions_listing_id", "listing_versions", ["listing_id"])
    op.create_index("ix_listing_versions_evidence_hash", "listing_versions", ["evidence_hash"])
    op.create_index("ix_listing_versions_detected_at", "listing_versions", ["detected_at"])


def downgrade() -> None:
    op.drop_index("ix_listing_versions_detected_at", table_name="listing_versions")
    op.drop_index("ix_listing_versions_evidence_hash", table_name="listing_versions")
    op.drop_index("ix_listing_versions_listing_id", table_name="listing_versions")
    op.drop_table("listing_versions")

    op.drop_column("deadline_changes", "evidence_hash")
    op.drop_column("deadline_changes", "evidence_url")
    op.drop_column("deadline_changes", "change_type")

    op.drop_index("ix_listings_evidence_hash", table_name="listings")
    op.drop_index("ix_listings_needs_recheck", table_name="listings")
    op.drop_column("listings", "evidence_hash")
    op.drop_column("listings", "last_verified_at")
    op.drop_column("listings", "needs_recheck")
    op.drop_column("listings", "verification_status")
    op.drop_column("listings", "extension_count")
    op.drop_column("listings", "original_last_date")
