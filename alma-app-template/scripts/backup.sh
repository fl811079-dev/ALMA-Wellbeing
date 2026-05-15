#!/usr/bin/env bash
# ============================================================
# ALMA-App — Script de Backup Automático de Base de Datos
# ============================================================
# Crea un dump .sql con timestamp de la base de datos completa.
# Guarda en ./backups/ y conserva solo los últimos 7 backups.
#
# USO:
#   bash scripts/backup.sh
#
# AUTOMATIZADO (cron — cada día a las 02:00):
#   0 2 * * * cd /ruta/al/proyecto && bash scripts/backup.sh >> /var/log/alma-backup.log 2>&1
#
# REQUISITOS:
#   - pg_dump instalado (viene con postgresql-client)
#   - DATABASE_URL configurado en el entorno o en .env
#
# VARIABLES DE ENTORNO:
#   DATABASE_URL  — connection string de PostgreSQL (obligatorio)
#   BACKUP_DIR    — directorio de backups (default: ./backups)
#   MAX_BACKUPS   — máximo de backups a conservar (default: 7)
# ============================================================

set -euo pipefail

# ── Cargar .env si DATABASE_URL no está en el entorno ────────
if [ -z "${DATABASE_URL:-}" ] && [ -f ".env" ]; then
  set -o allexport
  # shellcheck disable=SC1091
  source .env
  set +o allexport
fi

if [ -z "${DATABASE_URL:-}" ]; then
  echo "[ERROR] DATABASE_URL no está configurado."
  echo "        Agrégalo a tu entorno o al archivo .env"
  exit 1
fi

# ── Configuración ─────────────────────────────────────────────
BACKUP_DIR="${BACKUP_DIR:-./backups}"
MAX_BACKUPS="${MAX_BACKUPS:-7}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
APP_NAME="${APP_NAME:-alma}"
FILENAME="${APP_NAME}_backup_${TIMESTAMP}.sql"
FILEPATH="${BACKUP_DIR}/${FILENAME}"

# ── Crear directorio de backups ───────────────────────────────
mkdir -p "$BACKUP_DIR"

# ── Ejecutar backup ───────────────────────────────────────────
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Iniciando backup de base de datos..."
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Destino: ${FILEPATH}"

pg_dump "$DATABASE_URL" \
  --no-owner \
  --no-acl \
  --format=plain \
  --encoding=UTF8 \
  > "$FILEPATH"

SIZE=$(du -h "$FILEPATH" | cut -f1)
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup completado: ${FILENAME} (${SIZE})"

# ── Rotar backups antiguos ────────────────────────────────────
BACKUP_COUNT=$(ls -1 "${BACKUP_DIR}"/${APP_NAME}_backup_*.sql 2>/dev/null | wc -l)
if [ "$BACKUP_COUNT" -gt "$MAX_BACKUPS" ]; then
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Eliminando backups antiguos (conservando últimos ${MAX_BACKUPS})..."
  ls -t "${BACKUP_DIR}"/${APP_NAME}_backup_*.sql | tail -n +"$((MAX_BACKUPS + 1))" | xargs rm -f
fi

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Listo. Backups disponibles:"
ls -lh "${BACKUP_DIR}"/${APP_NAME}_backup_*.sql 2>/dev/null || echo "  (ninguno)"
