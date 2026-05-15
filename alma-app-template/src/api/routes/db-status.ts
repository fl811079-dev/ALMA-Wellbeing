/**
 * GET /api/db-status
 * ==================
 * Endpoint de salud de la base de datos con monitoreo de expiración.
 * Usado por el componente DbAlert para mostrar alertas en el frontend.
 *
 * Respuesta:
 * {
 *   db_healthy: boolean       — true si la BD responde
 *   db_error: string | null   — mensaje de error si falla
 *   provider: string          — proveedor detectado (render/supabase/neon/aws/local/unknown)
 *   host: string              — hostname de la BD
 *   database: string          — nombre de la base de datos
 *   expiry_date: string|null  — DB_EXPIRY_DATE del entorno
 *   days_until_expiry: number|null — días hasta expiración
 *   alert: boolean            — true si quedan ≤ 15 días
 *   checked_at: string        — timestamp ISO 8601
 * }
 *
 * Variables de entorno requeridas:
 *   DATABASE_URL   — connection string de PostgreSQL
 *   DB_EXPIRY_DATE — fecha de expiración ISO 8601 (opcional, ej: "2026-06-02")
 *
 * Dependencias: express, pg, ./../../lib/db/provider-manager
 */

import { Router, type IRouter } from "express";
import { Pool } from "pg";
import { detectProvider } from "../../lib/db/provider-manager.js";

const router: IRouter = Router();

// Crea el pool una vez — reutilizado en cada request
let pool: Pool | null = null;
function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: process.env["DATABASE_URL"] });
  }
  return pool;
}

router.get("/db-status", async (_req, res) => {
  // ── Verificar salud de la BD ───────────────────────────────
  let dbHealthy = false;
  let dbError: string | null = null;

  try {
    const client = await getPool().connect();
    await client.query("SELECT 1");
    client.release();
    dbHealthy = true;
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Unknown database error";
  }

  // ── Detectar proveedor ─────────────────────────────────────
  const providerInfo = detectProvider();

  // ── Calcular expiración ────────────────────────────────────
  const expiryDateStr = process.env["DB_EXPIRY_DATE"] ?? null;
  let daysUntilExpiry: number | null = null;
  let alert = false;

  if (expiryDateStr) {
    const expiry = new Date(expiryDateStr);
    const now = new Date();
    const diffMs = expiry.getTime() - now.getTime();
    daysUntilExpiry = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    alert = daysUntilExpiry <= 15;
  }

  res.json({
    db_healthy: dbHealthy,
    db_error: dbError,
    provider: providerInfo.provider,
    host: providerInfo.host,
    database: providerInfo.database,
    expiry_date: expiryDateStr,
    days_until_expiry: daysUntilExpiry,
    alert,
    checked_at: new Date().toISOString(),
  });
});

export default router;
