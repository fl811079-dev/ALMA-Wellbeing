# ALMA-App Template

> Template reutilizable extraído de **FERCRI Wellbeing-Mentor**.
> Incluye portabilidad total de base de datos, monitoreo de expiración, backup automático y configuración de marca centralizada.

## Contenido del template

```
alma-app-template/
├── src/
│   ├── lib/
│   │   ├── brand.ts               ← Configuración central de marca y contactos
│   │   └── db/
│   │       └── provider-manager.ts ← Capa de portabilidad de base de datos
│   ├── components/
│   │   └── alma/
│   │       └── DbAlert.tsx        ← Banner de alerta de expiración (React)
│   └── api/
│       └── routes/
│           └── db-status.ts       ← Endpoint GET /api/db-status (Express)
├── scripts/
│   └── backup.sh                  ← Script de backup automático (pg_dump)
├── MIGRACION.md                   ← Guía de emergencia de migración (5 min)
├── .env.example                   ← Variables de entorno necesarias
├── package.json
└── tsconfig.json
```

---

## Inicio rápido

### 1. Instalar dependencias

```bash
npm install
# o
pnpm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
# Edita .env con tus valores reales
```

### 3. Personalizar marca

Edita `src/lib/brand.ts` — un solo archivo actualiza toda la aplicación:

```typescript
export const BRAND = {
  name: "TU-MARCA",
  tagline: "Tu Tagline",
  location: "Tu Ciudad, País",
  whatsapp: {
    primary: { number: "591XXXXXXXX", display: "+591 XX XXX XXX", label: "Consultas" },
    secondary: { number: "591XXXXXXXX", display: "+591 XX XXX XXX", label: "Soporte" },
  },
  email: "hola@tumarca.com",
  // ...
};
```

### 4. Integrar en tu app React (DbAlert)

```tsx
// App.tsx
import { DbAlert } from "./src/components/alma/DbAlert";

function App() {
  return (
    <>
      <DbAlert />
      {/* resto de tu app */}
    </>
  );
}
```

### 5. Integrar en tu API Express (db-status)

```typescript
// routes/index.ts
import dbStatusRouter from "./src/api/routes/db-status";
router.use(dbStatusRouter);
```

### 6. Configurar monitoreo de expiración

Agrega `DB_EXPIRY_DATE=2026-06-02` en tus variables de entorno.
El banner se activará automáticamente cuando queden ≤ 15 días.

### 7. Configurar backup automático

```bash
# Manual
bash scripts/backup.sh

# Cron — cada día a las 02:00
0 2 * * * cd /ruta/al/proyecto && bash scripts/backup.sh >> /var/log/alma-backup.log 2>&1
```

---

## Cambio de proveedor de base de datos (sin tocar código)

| Proveedor | DATABASE_URL |
|---|---|
| Render | `postgres://user:pass@host.render.com:5432/db` |
| Supabase | `postgres://postgres:pass@db.xxx.supabase.co:5432/postgres` |
| Neon | `postgres://user:pass@ep-xxx.neon.tech/neondb?sslmode=require` |
| Local | `postgres://postgres:postgres@localhost:5432/alma` |

Solo cambia `DATABASE_URL` → reinicia el servidor → listo.

Verifica con: `GET /api/db-status`

---

## Proveedores gratuitos recomendados

| Proveedor | Almacenamiento | Límite de tiempo |
|---|---|---|
| Supabase | 500 MB | Sin expiración |
| Neon | 512 MB | Sin expiración |
| Render | 1 GB | 90 días (free tier) |
| Railway | 1 GB | Sin expiración |

---

## Guía de migración de emergencia

Ver `MIGRACION.md` — guía completa en menos de 5 minutos.

---

*Template generado desde FERCRI Wellbeing-Mentor — Liderazgo Científico | Santa Cruz, Bolivia*
