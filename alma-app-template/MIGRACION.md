# 🚨 MIGRACION.md — Guía de Emergencia ALMA-App

> **Objetivo:** Mover la base de datos a un nuevo servidor en menos de 5 minutos.
> Guarda este archivo impreso o en un lugar seguro fuera del servidor.

---

## Identidad del Proyecto

| Campo | Valor |
|---|---|
| Aplicación | **ALMA-App** |
| Marca | **FERCRI / Liderazgo Científico** |
| Ubicación | **Santa Cruz, Bolivia** |
| WhatsApp Principal | **+591 64544229** |
| WhatsApp Secundario | **+591 63479362** |

---

## Variables Críticas — Guarda Fuera del Servidor

```bash
# Base de datos (cambia SOLO esta URL para migrar)
DATABASE_URL=postgres://user:password@host:5432/dbname

# Monitoreo de expiración (ISO 8601)
DB_EXPIRY_DATE=2026-06-02

# Frontend
VITE_API_URL=https://tu-api.ejemplo.com
```

---

## Migración en 5 Pasos

### Paso 1 — Backup del proveedor actual (30 seg)

```bash
bash scripts/backup.sh
# Resultado: backups/alma_backup_YYYYMMDD_HHMMSS.sql
```

### Paso 2 — Crear nueva base de datos (1 min)

| Proveedor | URL | Plan gratuito |
|---|---|---|
| **Supabase** | https://supabase.com | ✅ 500 MB — sin expiración |
| **Neon** | https://neon.tech | ✅ 512 MB — sin expiración |
| **Render** | https://render.com | ✅ 1 GB — 90 días |
| **Railway** | https://railway.app | ✅ 1 GB — sin expiración |

### Paso 3 — Restaurar datos (1 min)

```bash
# Reemplaza $NEW_DATABASE_URL con la URL del nuevo proveedor
psql $NEW_DATABASE_URL < backups/alma_backup_YYYYMMDD_HHMMSS.sql
```

### Paso 4 — Actualizar variable de entorno (30 seg)

En tu plataforma de hosting (Render / Railway / etc.):
- Actualiza `DATABASE_URL` con el nuevo connection string
- Guarda → el servidor se reinicia automáticamente

### Paso 5 — Verificar (30 seg)

```bash
curl https://tu-api.ejemplo.com/api/db-status
```

Respuesta esperada:
```json
{
  "db_healthy": true,
  "provider": "neon",
  "alert": false
}
```

---

## Cambio de Proveedor — Sin Tocar el Código

```
# Hoy: Render (free tier, 90 días)
DATABASE_URL=postgres://user:pass@host.render.com:5432/alma

# Mañana: Neon (gratis, sin expiración)
DATABASE_URL=postgres://user:pass@ep-xxx.neon.tech/neondb?sslmode=require
```

El módulo `src/lib/db/provider-manager.ts` detecta el proveedor automáticamente.

---

## Comandos de Emergencia

```bash
# Ver estado de la BD ahora mismo
curl https://tu-api.ejemplo.com/api/db-status

# Backup manual inmediato
bash scripts/backup.sh

# Listar backups disponibles
ls -lh backups/

# Restaurar backup en nueva BD
psql $NEW_DATABASE_URL < backups/alma_backup_LATEST.sql

# Sincronizar schema después de migrar
npm run db:push
```

---

## Backup Automático (Cron)

```bash
# Edita el crontab
crontab -e

# Agrega esta línea (backup diario a las 02:00 AM)
0 2 * * * cd /ruta/a/alma-app && bash scripts/backup.sh >> /var/log/alma-backup.log 2>&1
```

---

*ALMA-App Template — Liderazgo Científico | Santa Cruz, Bolivia*
