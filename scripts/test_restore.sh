#!/usr/bin/env bash
# Automated PostgreSQL restore verification script.
# Restores the latest (or specified) .dump into a temporary database, checks schema & row counts, then drops it.
# Usage:
#   ./scripts/test_restore.sh [path/to/backup.dump]

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

POSTGRES_USER="${POSTGRES_USER:-postgres}"
BACKUP_DIR="${BACKUP_DIR:-$REPO_ROOT/backups/postgres}"
COMPOSE_CMD="${COMPOSE_CMD:-docker compose}"
TEST_DB="lastbell_restore_test_$(date -u +%Y%m%d_%H%M%S)"

DUMP_FILE="${1:-}"
if [[ -z "$DUMP_FILE" ]]; then
  DUMP_FILE="$(find "$BACKUP_DIR/daily" -maxdepth 1 -type f -name '*.dump' 2>/dev/null | sort -r | head -n 1 || true)"
fi

if [[ -z "$DUMP_FILE" || ! -f "$DUMP_FILE" ]]; then
  echo "ERROR: No dump file found to test restore." >&2
  exit 1
fi

if [[ -f "${DUMP_FILE}.sha256" ]]; then
  sha256sum -c "${DUMP_FILE}.sha256"
fi

cleanup() {
  $COMPOSE_CMD exec -T postgres psql -U "$POSTGRES_USER" -d postgres -v ON_ERROR_STOP=1 \
    -c "DROP DATABASE IF EXISTS \"$TEST_DB\";" >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "[restore-test] Creating temporary database '$TEST_DB'..."
$COMPOSE_CMD exec -T postgres psql -U "$POSTGRES_USER" -d postgres -v ON_ERROR_STOP=1 \
  -c "CREATE DATABASE \"$TEST_DB\";"

echo "[restore-test] Restoring '$DUMP_FILE' into '$TEST_DB'..."
$COMPOSE_CMD exec -T postgres pg_restore \
  -U "$POSTGRES_USER" \
  -d "$TEST_DB" \
  --no-owner \
  --no-privileges \
  --exit-on-error < "$DUMP_FILE"

echo "[restore-test] Verifying core tables and row counts..."
$COMPOSE_CMD exec -T postgres psql -U "$POSTGRES_USER" -d "$TEST_DB" -v ON_ERROR_STOP=1 -c "
SELECT 'listings' AS table_name, COUNT(*) AS rows FROM listings
UNION ALL SELECT 'vacancies', COUNT(*) FROM vacancies
UNION ALL SELECT 'organizations', COUNT(*) FROM organizations
UNION ALL SELECT 'deadline_changes', COUNT(*) FROM deadline_changes
UNION ALL SELECT 'users', COUNT(*) FROM users
UNION ALL SELECT 'alerts', COUNT(*) FROM alerts;
"

echo "[restore-test] SUCCESS: Backup '$DUMP_FILE' restored and verified cleanly."
