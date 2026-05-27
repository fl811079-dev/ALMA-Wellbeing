# ALMA — Wellbeing Mentor

**ALMA** (Asistente Logoterapéutica y Mediadora del Aprendizaje) es una plataforma de salud mental digital creada por **FERCRI Mentor & Consultor**, bajo la supervisión clínica del **Dr. (c) Fernando Cristian (Cristodfer)**, Psicólogo Clínico y Profesor Universitario con más de 25 años de experiencia.

Opera bajo el framework terapéutico **C.A.L.M.A.**:
- **C** — Conexión empática
- **A** — Acompañamiento sin juicio
- **L** — Lenguaje terapéutico adaptativo
- **M** — Mediación del Aprendizaje
- **A** — Autonomía progresiva

---

## Tecnologías

| Capa | Stack |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS |
| Backend | Express 5 + TypeScript + Node.js |
| Base de datos | PostgreSQL (Drizzle ORM) |
| IA | Google Gemini (streaming SSE) |
| Monorepo | pnpm workspaces |

---

## Deploy en Replit (recomendado — ya configurado)

La app está publicada automáticamente en:
**https://wellbeing-mentor--fcl472332.replit.app**

Replit gestiona el servidor, la base de datos PostgreSQL y el dominio sin costo adicional.

---

## Deploy en Render (backend) + Vercel (frontend)

### Prerrequisitos

- Cuenta en [render.com](https://render.com) (plan Free)
- Cuenta en [vercel.com](https://vercel.com) (plan Free)
- PostgreSQL gratuito: [Supabase](https://supabase.com), [Neon](https://neon.tech) o [Render Postgres](https://render.com/docs/databases)

### 1. Deploy del backend en Render

```bash
# El archivo render.yaml ya está configurado en la raíz del proyecto.
# Solo conecta el repositorio en Render y configura las variables de entorno:
```

**Variables de entorno en Render (Settings → Environment):**

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Connection string de PostgreSQL |
| `AI_INTEGRATIONS_GEMINI_API_KEY` | Clave de API de Google Gemini |
| `AI_INTEGRATIONS_GEMINI_BASE_URL` | URL base de la API de Gemini |
| `FRONTEND_URL` | URL del frontend en Vercel (para CORS) |
| `NODE_ENV` | `production` |
| `PORT` | Asignado automáticamente por Render |

Después del primer deploy, anota la URL pública del backend:
`https://wellbeing-mentor-api.onrender.com`

### 2. Migrar el schema de base de datos

Una vez que `DATABASE_URL` esté configurada, ejecuta localmente:

```bash
pnpm --filter @workspace/db run push
```

### 3. Deploy del frontend en Vercel

```bash
# Conecta el repositorio en Vercel y configura:
```

**Variables de entorno en Vercel (Settings → Environment Variables):**

| Variable | Valor |
|---|---|
| `VITE_API_URL` | URL del backend en Render (ej: `https://wellbeing-mentor-api.onrender.com`) |

**Build & Output Settings en Vercel:**
- Framework: `Vite`
- Build Command: `npm install -g pnpm@10 && pnpm install && pnpm --filter @workspace/fercri-mentor run build`
- Output Directory: `artifacts/fercri-mentor/dist/public`

### 4. Verificar el deploy

```bash
# Health check del backend:
curl https://wellbeing-mentor-api.onrender.com/api/health
# Respuesta esperada: { "status": "ok", "agent": "ALMA" }
```

---

## Deploy en otras plataformas (Railway, Fly.io, DigitalOcean, Heroku)

El backend es una app Node.js estándar. Para cualquier plataforma:

```bash
# Build
npm install -g pnpm@10
pnpm install --frozen-lockfile
pnpm --filter @workspace/api-server run build

# Start
node --enable-source-maps artifacts/api-server/dist/index.mjs
```

Variables de entorno necesarias: `DATABASE_URL`, `PORT`, `NODE_ENV`, `FRONTEND_URL`, `AI_INTEGRATIONS_GEMINI_API_KEY`, `AI_INTEGRATIONS_GEMINI_BASE_URL`.

---

## Desarrollo local

```bash
# 1. Instalar dependencias
pnpm install

# 2. Copiar variables de entorno
cp .env.example .env
# Edita .env con tus valores reales

# 3. Crear tablas en la BD
pnpm --filter @workspace/db run push

# 4. Iniciar servidores (en terminales separadas)
pnpm --filter @workspace/api-server run dev    # Puerto 8080
pnpm --filter @workspace/fercri-mentor run dev  # Puerto configurable via PORT
```

---

## Estructura del proyecto

```
├── artifacts/
│   ├── api-server/         # Backend Express + TypeScript
│   │   └── src/
│   │       ├── app.ts      # CORS, middleware, rutas
│   │       └── routes/
│   │           ├── health.ts       # GET /api/health
│   │           ├── gemini/         # Chat ALMA (streaming SSE)
│   │           └── db-status.ts    # Estado de la BD
│   └── fercri-mentor/      # Frontend React + Vite
│       └── src/
│           ├── pages/chat.tsx      # Pantalla ALMA
│           ├── components/alma/    # Avatar animado
│           └── lib/brand.ts        # Configuración central
├── lib/
│   └── db/                 # Drizzle ORM + schema PostgreSQL
├── render.yaml             # Configuración de Render.com
├── .env.example            # Plantilla de variables de entorno
└── README.md
```

---

## Contacto

**Dr. (c) Fernando Cristian Lopez**
Psicólogo Clínico | Investigador Doctoral | Especialista en Logoterapia Avanzada

- WhatsApp: [wa.me/59164544229](https://wa.me/59164544229)
- WhatsApp: [wa.me/59163479362](https://wa.me/59163479362)
- Organización: FERCRI Mentor & Consultor — Santa Cruz, Bolivia
- Lema: *"Liderazgo Científico"*

---

## Notas legales

ALMA es una herramienta de apoyo psicoeducativo. **No reemplaza la atención profesional en salud mental.** En caso de crisis, contactar la línea de ayuda Bolivia: **800-10-0024**.

© FERCRI — Todos los Derechos Reservados | Patente de Biofeedback en Trámite
