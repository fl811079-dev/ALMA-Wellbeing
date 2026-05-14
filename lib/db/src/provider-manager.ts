/**
 * ALMA Provider Manager — Database Portability Layer
 * ===================================================
 * Switching database providers requires ONLY changing the
 * DATABASE_URL environment variable. No code changes needed.
 *
 * Provider     | Example Connection String
 * -------------|----------------------------------------------------------------
 * Render       | postgres://user:pass@hostname.render.com:5432/dbname
 * Supabase     | postgres://postgres:pass@db.xxx.supabase.co:5432/postgres
 * Neon         | postgres://user:pass@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
 * AWS RDS      | postgres://user:pass@xxx.rds.amazonaws.com:5432/dbname
 * Local        | postgres://postgres:postgres@localhost:5432/alma
 *
 * After changing DATABASE_URL:
 *   1. Run: pnpm --filter @workspace/db run push   (sync schema)
 *   2. Restart the API server
 *   3. Verify: GET /api/db-status
 */

export type DatabaseProvider =
  | "render"
  | "supabase"
  | "neon"
  | "aws"
  | "local"
  | "unknown";

export interface ProviderInfo {
  provider: DatabaseProvider;
  host: string;
  database: string;
  ssl: boolean;
}

/**
 * Detects which provider is being used from the DATABASE_URL.
 * Safe to call without a live DB connection.
 */
export function detectProvider(databaseUrl?: string): ProviderInfo {
  const url = databaseUrl ?? process.env["DATABASE_URL"] ?? "";

  if (!url) {
    return { provider: "unknown", host: "", database: "", ssl: false };
  }

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    const database = parsed.pathname.replace(/^\//, "");
    const ssl =
      parsed.searchParams.has("sslmode") || parsed.searchParams.has("ssl");

    let provider: DatabaseProvider = "unknown";
    if (host.includes("render.com")) provider = "render";
    else if (host.includes("supabase.co")) provider = "supabase";
    else if (host.includes("neon.tech")) provider = "neon";
    else if (
      host.includes("rds.amazonaws.com") ||
      host.includes(".aws.")
    )
      provider = "aws";
    else if (host === "localhost" || host === "127.0.0.1") provider = "local";

    return { provider, host, database, ssl };
  } catch {
    return { provider: "unknown", host: "", database: "", ssl: false };
  }
}

/**
 * Returns a human-readable migration checklist for moving to a new provider.
 */
export function getMigrationChecklist(targetProvider: DatabaseProvider): string[] {
  return [
    `1. Crea la nueva base de datos en ${targetProvider}`,
    "2. Copia el connection string (DATABASE_URL) del nuevo proveedor",
    "3. Crea un backup del proveedor actual: bash scripts/backup.sh",
    "4. Actualiza DATABASE_URL en las variables de entorno del servidor",
    "5. Restaura el backup: psql $NEW_DATABASE_URL < backups/alma_backup_LATEST.sql",
    "6. Sincroniza el schema: pnpm --filter @workspace/db run push",
    "7. Reinicia el servidor API",
    "8. Verifica: GET /api/db-status",
  ];
}
