#!/usr/bin/env bash
# Automated daily PostgreSQL backup with SHA-256 checksum, retention, and off-VPS sync.
# Usage:
#   ./scripts/backup_postgres.sh
# Environment (loaded from .env if present):
#   POSTGRES_USER, POSTGRES_DB, BACKUP_DIR, RCLONE_REMOTE, BACKUP_SCP_DEST, HEALTHCHECK_URL_BACKUP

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
POSTGRES_DB="${POSTGRES_DB:-jobalert}"
BACKUP_DIR="${BACKUP_DIR:-$REPO_ROOT/backups/postgres}"
DAILY_KEEP="${BACKUP_DAILY_KEEP:-7}"
WEEKLY_KEEP="${BACKUP_WEEKLY_KEEP:-4}"
COMPOSE_CMD="${COMPOSE_CMD:-docker compose}"

mkdir -p "$BACKUP_DIR/daily" "$BACKUP_DIR/weekly"

STAMP="$(date -u +%Y%m%d_%H%M%S)"
DOW="$(date -u +%u)" # 7 = Sunday
DUMP_FILE="$BACKUP_DIR/daily/${POSTGRES_DB}_${STAMP}.dump"
TMP_FILE="${DUMP_FILE}.tmp"

log() {
  printf '[%s] [backup] %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"
}

cleanup() {
  rm -f "$TMP_FILE"
}
trap cleanup EXIT

log "Starting pg_dump for database '$POSTGRES_DB'..."
$COMPOSE_CMD exec -T postgres pg_dump \
  -U "$POSTGRES_USER" \
  -d "$POSTGRES_DB" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --compress=6 > "$TMP_FILE"

if [[ ! -s "$TMP_FILE" ]]; then
  log "ERROR: Backup file is empty!"
  exit 1
fi

mv "$TMP_FILE" "$DUMP_FILE"
sha256sum "$DUMP_FILE" > "${DUMP_FILE}.sha256"
log "Created $DUMP_FILE ($(du -h "$DUMP_FILE" | cut -f1))"

# Keep Sunday snapshot in weekly/
if [[ "$DOW" == "7" ]]; then
  WEEKLY_FILE="$BACKUP_DIR/weekly/${POSTGRES_DB}_${STAMP}.dump"
  cp "$DUMP_FILE" "$WEEKLY_FILE"
  sha256sum "$WEEKLY_FILE" > "${WEEKLY_FILE}.sha256"
  log "Copied weekly snapshot to $WEEKLY_FILE"
fi

# Off-VPS upload (rclone preferred; fallback to scp if BACKUP_SCP_DEST is set)
if [[ -n "${RCLONE_REMOTE:-}" ]]; then
  log "Uploading backups off-VPS via rclone to '$RCLONE_REMOTE'..."
  rclone copy "$DUMP_FILE" "$RCLONE_REMOTE/daily/" --transfers 2
  rclone copy "${DUMP_FILE}.sha256" "$RCLONE_REMOTE/daily/" --transfers 2
  if [[ "$DOW" == "7" ]]; then
    rclone copy "$BACKUP_DIR/weekly/" "$RCLONE_REMOTE/weekly/" --transfers 2
  fi
  log "Off-VPS rclone upload succeeded."
elif [[ -n "${BACKUP_SCP_DEST:-}" ]]; then
  log "Uploading backup off-VPS via scp to '$BACKUP_SCP_DEST'..."
  scp -q "$DUMP_FILE" "${DUMP_FILE}.sha256" "$BACKUP_SCP_DEST/"
  log "Off-VPS scp upload succeeded."
else
  log "WARNING: Neither RCLONE_REMOTE nor BACKUP_SCP_DEST is set; backup is local-only!"
fi

# Retention pruning (local)
find "$BACKUP_DIR/daily" -maxdepth 1 -type f -name '*.dump' | sort -r | tail -n +"$((DAILY_KEEP + 1))" | while read -r old; do
  rm -f "$old" "${old}.sha256"
done
find "$BACKUP_DIR/weekly" -maxdepth 1 -type f -name '*.dump' | sort -r | tail -n +"$((WEEKLY_KEEP + 1))" | while read -r old; do
  rm -f "$old" "${old}.sha256"
done

if [[ -n "${HEALTHCHECK_URL_BACKUP:-}" ]]; then
  curl -fsS -m 10 --retry 2 "$HEALTHCHECK_URL_BACKUP" >/dev/null || log "WARNING: Healthcheck ping failed"
fi

log "Backup completed successfully."
