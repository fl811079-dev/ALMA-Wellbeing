import { useState, useEffect, useCallback } from "react";
import { AlertTriangle, X, Database, RefreshCw, ExternalLink } from "lucide-react";

interface DbStatus {
  db_healthy: boolean;
  db_error: string | null;
  provider: string;
  expiry_date: string | null;
  days_until_expiry: number | null;
  alert: boolean;
  checked_at: string;
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "";
const DISMISS_KEY = "alma_db_alert_dismissed_days";

export function DbAlert() {
  const [status, setStatus] = useState<DbStatus | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/db-status`);
      if (!res.ok) return;
      const data = (await res.json()) as DbStatus;
      setStatus(data);
      const storedDays = sessionStorage.getItem(DISMISS_KEY);
      if (storedDays !== String(data.days_until_expiry)) {
        setDismissed(false);
      }
    } catch {
      // Silently fail — never block the UI for monitoring
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const id = setInterval(fetchStatus, 60 * 60 * 1000);
    return () => clearInterval(id);
  }, [fetchStatus]);

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, String(status?.days_until_expiry));
    setDismissed(true);
  };

  if (loading || !status || dismissed) return null;
  if (status.db_healthy && !status.alert) return null;

  const isUrgent = !status.db_healthy || (status.days_until_expiry ?? 999) <= 5;
  const bg = isUrgent ? "bg-red-600" : "bg-amber-500";

  let message: string;
  if (!status.db_healthy) {
    message = "⚠️ La base de datos no responde. Verifique DATABASE_URL y el proveedor.";
  } else if (status.days_until_expiry !== null) {
    message = isUrgent
      ? `🚨 URGENTE: La base de datos expira en ${status.days_until_expiry} día(s) (${status.expiry_date}). ¡Migre ahora!`
      : `⚠️ La base de datos expira en ${status.days_until_expiry} días (${status.expiry_date}). Prepare la migración.`;
  } else {
    message = "⚠️ Problema detectado en la base de datos.";
  }

  return (
    <div
      role="alert"
      className={`fixed top-0 left-0 right-0 z-[200] ${bg} text-white px-4 py-3 flex items-center justify-between gap-4 shadow-xl`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {status.db_healthy ? (
          <AlertTriangle className="w-5 h-5 shrink-0" />
        ) : (
          <Database className="w-5 h-5 shrink-0" />
        )}
        <span className="text-sm font-semibold truncate">{message}</span>
        <a
          href="https://github.com/fl811079-dev/Wellbeing-Mentor/blob/master/MIGRACION.md"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1 underline text-white text-sm font-bold hover:opacity-80 shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Guía de migración
        </a>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={fetchStatus}
          aria-label="Actualizar estado de la base de datos"
          title="Actualizar"
          className="opacity-70 hover:opacity-100 transition-opacity"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
        <button
          onClick={handleDismiss}
          aria-label="Cerrar alerta"
          className="opacity-70 hover:opacity-100 transition-opacity"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
