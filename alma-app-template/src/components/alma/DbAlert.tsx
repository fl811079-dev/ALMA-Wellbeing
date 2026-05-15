/**
 * DbAlert — Banner de Alerta de Expiración de Base de Datos
 * ==========================================================
 * Se muestra automáticamente cuando:
 *   - La base de datos no responde (rojo)
 *   - Quedan ≤ 15 días para la expiración (amarillo)
 *   - Quedan ≤ 5 días para la expiración (rojo urgente)
 *
 * Requiere:
 *   - El endpoint GET /api/db-status corriendo en el API server
 *   - Variables de entorno: VITE_API_URL (o vacío para mismo origen)
 *   - DB_EXPIRY_DATE configurado en el servidor (ISO 8601)
 *
 * Uso:
 *   import { DbAlert } from "./components/alma/DbAlert";
 *   // En App.tsx: <DbAlert /> (antes del router)
 *
 * Dependencias: lucide-react, tailwindcss
 */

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

// Configura la URL base del API. Si el frontend y el API están en el mismo origen,
// deja vacío. Si están en dominios separados, usa la variable de entorno.
const API_BASE = (import.meta.env["VITE_API_URL"] as string | undefined) ?? "";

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
      // Reactiva el banner si los días cambiaron desde la última vez que se cerró
      const storedDays = sessionStorage.getItem(DISMISS_KEY);
      if (storedDays !== String(data.days_until_expiry)) {
        setDismissed(false);
      }
    } catch {
      // Falla silenciosamente — nunca bloquear la UI por monitoreo
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    // Re-verifica cada hora
    const id = setInterval(fetchStatus, 60 * 60 * 1000);
    return () => clearInterval(id);
  }, [fetchStatus]);

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, String(status?.days_until_expiry));
    setDismissed(true);
  };

  // No mostrar nada si: cargando, sin datos, descartado, o todo está bien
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
        {/* Enlace a la guía de migración — actualiza con tu URL de GitHub */}
        <a
          href="./MIGRACION.md"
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
