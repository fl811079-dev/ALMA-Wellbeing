import { Router, type IRouter } from "express";
import { pool } from "@workspace/db";
import { detectProvider } from "@workspace/db/provider-manager";

const router: IRouter = Router();

/**
 * GET /api/db-status
 * Returns database health, provider info, and expiration alert.
 * Used by the ALMA admin panel to warn before service suspension.
 *
 * Set DB_EXPIRY_DATE (ISO 8601) to enable expiration monitoring.
 * An alert fires when ≤ 15 days remain.
 */
router.get("/db-status", async (_req, res) => {
  let dbHealthy = false;
  let dbError: string | null = null;

  try {
    const client = await pool.connect();
    await client.query("SELECT 1");
    client.release();
    dbHealthy = true;
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Unknown database error";
  }

  const providerInfo = detectProvider();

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
