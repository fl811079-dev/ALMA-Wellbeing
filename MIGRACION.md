# 🚨 MIGRACION.md — Guía de Emergencia ALMA

> **Objetivo:** Mover ALMA a un nuevo servidor en menos de 5 minutos si el actual falla.

---

## Información de Identidad Protegida

| Campo | Valor |
|---|---|
| Marca | **FERCRI Mentor & Consultor** |
| Identidad | **Liderazgo Científico** |
| Ubicación | **Santa Cruz, Bolivia** |
| Director | **Dr. (c) Fernando Cristian** |
| WhatsApp Principal | **+591 64544229** |
| WhatsApp Secundario | **+591 63479362** |
| Email | contacto@fercri.com |

---

## Variables de Entorno Críticas

Guarda estas variables en un lugar seguro **fuera del servidor** (ej: gestor de contraseñas):

```bash
# Base de datos
DATABASE_URL=postgres://user:password@host:5432/dbname

# IA — Gemini
AI_INTEGRATIONS_GEMINI_BASE_URL=https://...
AI_INTEGRATIONS_GEMINI_API_KEY=AIza...

# Frontend
VITE_API_URL=https://tu-api.onrender.com

# Monitoreo (opcional)
DB_EXPIRY_DATE=2026-06-02
```

---

## Plan de Migración en 5 Minutos

### Paso 1 — Crear backup (30 segundos)
```bash
bash scripts/backup.sh
# El archivo se guarda en ./backups/alma_backup_YYYYMMDD_HHMMSS.sql
```

### Paso 2 — Crear nueva base de datos (1 minuto)

Elige un proveedor y crea la base de datos:

| Proveedor | URL | Plan gratuito |
|---|---|---|
| **Supabase** | https://supabase.com | ✅ 500 MB |
| **Neon** | https://neon.tech | ✅ 512 MB |
| **Render** | https://render.com/docs/databases | ✅ 1 GB / 90 días |
| **Railway** | https://railway.app | ✅ 1 GB |

### Paso 3 — Restaurar datos (1 minuto)
```bash
# Reemplaza $NEW_DATABASE_URL con la URL del nuevo proveedor
psql $NEW_DATABASE_URL < backups/alma_backup_LATEST.sql
```

### Paso 4 — Actualizar variables de entorno (1 minuto)

En Render.com → Dashboard → Servicio → Environment:
1. Actualiza `DATABASE_URL` con el nuevo connection string
2. Guarda los cambios — el servidor se reinicia automáticamente

### Paso 5 — Sincronizar schema y verificar (1 minuto)
```bash
# Sincronizar el schema de Drizzle con la nueva base de datos
pnpm --filter @workspace/db run push

# Verificar que todo está bien
curl https://tu-api.onrender.com/api/db-status
```

**Respuesta esperada:**
```json
{
  "db_healthy": true,
  "provider": "neon",
  "alert": false
}
```

---

## Comandos de Emergencia Rápida

```bash
# Ver estado actual de la base de datos
curl https://tu-api.onrender.com/api/db-status

# Backup manual inmediato
bash scripts/backup.sh

# Detectar proveedor actual
node -e "import('./lib/db/src/provider-manager.ts').then(m => console.log(m.detectProvider()))"

# Listar backups disponibles
ls -lh backups/

# Restaurar backup específico
psql $NEW_DATABASE_URL < backups/alma_backup_20260602_020000.sql
```

---

## Cambio de Proveedor — Sin Tocar el Código

ALMA usa **Drizzle ORM** como capa de abstracción. El código es completamente agnóstico al servidor de base de datos.

```
# Hoy: Render PostgreSQL
DATABASE_URL=postgres://user:pass@hostname.render.com:5432/alma

# Mañana: Neon (sin cambiar una sola línea de código)
DATABASE_URL=postgres://user:pass@ep-xxx.neon.tech/neondb?sslmode=require
```

Consulta el módulo de portabilidad: `lib/db/src/provider-manager.ts`

---

## Automatizar Backups (Cron)

Para ejecutar el backup automáticamente cada 24 horas, agrega esto al crontab del servidor:

```bash
# Ejecutar backup diario a las 02:00 AM
0 2 * * * cd /ruta/al/proyecto && bash scripts/backup.sh >> /var/log/alma-backup.log 2>&1
```

---

## Contacto de Emergencia

Si la migración falla, contacta al equipo técnico vía:
- WhatsApp: **+591 64544229**
- WhatsApp: **+591 63479362**
- Email: contacto@fercri.com

---

*Documento mantenido por FERCRI — Liderazgo Científico | Santa Cruz, Bolivia*
