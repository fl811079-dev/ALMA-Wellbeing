#!/usr/bin/env bash
# ============================================================
# ALMA Database Auto-Backup Script
# ============================================================
# Creates a timestamped PostgreSQL dump (.sql) of the entire
# ALMA database and saves it to the ./backups/ directory.
# Keeps only the last 7 backups automatically.
#
# USAGE:
#   bash scripts/backup.sh
#
# AUTOMATED (cron — every 24 hours at 02:00):
#   0 2 * * * /path/to/project/scripts/backup.sh >> /var/log/alma-backup.log 2>&1
#
# REQUIREMENTS:
#   - pg_dump must be installed (comes with postgresql-client)
#   - DATABASE_URL must be set in environment or .env file
# ============================================================

set -euo pipefail

# ── Load DATABASE_URL from .env if not already in environment ─────────────────
if [ -z "${DATABASE_URL:-}" ] && [ -f ".env" ]; then
  set -o allexport
  # shellcheck disable=SC1091
  source .env
  set +o allexport
fi

if [ -z "${DATABASE_URL:-}" ]; then
  echo "[ERROR] DATABASE_URL is not set. Cannot create backup."
  echo "        Set it in your environment or add it to a .env file."
  exit 1
fi

# ── Configuration ─────────────────────────────────────────────────────────────
BACKUP_DIR="${BACKUP_DIR:-./backups}"
MAX_BACKUPS="${MAX_BACKUPS:-7}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
FILENAME="alma_backup_${TIMESTAMP}.sql"
FILEPATH="${BACKUP_DIR}/${FILENAME}"

# ── Create backup directory ───────────────────────────────────────────────────
mkdir -p "$BACKUP_DIR"

# ── Run backup ────────────────────────────────────────────────────────────────
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting ALMA database backup..."
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Output: ${FILEPATH}"

pg_dump "$DATABASE_URL" \
  --no-owner \
  --no-acl \
  --format=plain \
  --encoding=UTF8 \
  > "$FILEPATH"

SIZE=$(du -h "$FILEPATH" | cut -f1)
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup complete: ${FILENAME} (${SIZE})"

# ── Rotate old backups ────────────────────────────────────────────────────────
BACKUP_COUNT=$(ls -1 "${BACKUP_DIR}"/alma_backup_*.sql 2>/dev/null | wc -l)
if [ "$BACKUP_COUNT" -gt "$MAX_BACKUPS" ]; then
  TO_DELETE=$(ls -t "${BACKUP_DIR}"/alma_backup_*.sql | tail -n +"$((MAX_BACKUPS + 1))")
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Removing old backups:"
  echo "$TO_DELETE" | xargs rm -f
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Kept last ${MAX_BACKUPS} backups."
fi

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Done."
