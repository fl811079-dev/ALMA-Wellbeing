/**
 * ALMA-App — Configuración Central de Marca y Contactos
 * ======================================================
 * Edita SOLO este archivo para actualizar contactos y branding
 * en toda la aplicación. Los cambios aquí se propagan a todos
 * los componentes automáticamente.
 *
 * Reemplaza los valores PLACEHOLDER con los datos reales de tu proyecto.
 */

export const BRAND = {
  // ── Identidad ───────────────────────────────────────────────
  name: "ALMA",
  fullName: "ALMA Wellbeing Mentor",
  tagline: "Liderazgo Científico",
  location: "Santa Cruz, Bolivia",

  // ── Responsable ─────────────────────────────────────────────
  doctor: "Dr. (c) Fernando Cristian",
  doctorShort: "Dr. (c) Cristofer",
  title: "Psicólogo Clínico y Profesor Universitario",
  experience: "25 años de experiencia",
  description:
    "Plataforma profesional de psicología clínica, mentoría y crecimiento personal.",

  // ── Legal ───────────────────────────────────────────────────
  copyright: "ALMA-App - Todos los Derechos Reservados",
  patent: "",

  // ── Contacto WhatsApp ────────────────────────────────────────
  // Formato del número: código de país + número sin espacios ni "+"
  // Ejemplo Bolivia: "591" + "64544229" = "59164544229"
  whatsapp: {
    primary: {
      number: "59164544229",
      display: "+591 64544229",
      label: "Consultas y Sesiones",
    },
    secondary: {
      number: "59163479362",
      display: "+591 63479362",
      label: "Atención Directa",
    },
  },

  // ── Contacto general ────────────────────────────────────────
  email: "contacto@alma.com",
  responseTime: "En menos de 24 horas hábiles",
  modality: "Sesiones online para todo el mundo",

  // ── Mensaje predeterminado de WhatsApp ───────────────────────
  defaultWhatsAppMessage: encodeURIComponent(
    "Hola, me gustaría agendar una sesión de psicología o mentoría profesional",
  ),
} as const;

/**
 * Genera la URL de WhatsApp con mensaje predeterminado o personalizado.
 *
 * @example
 * buildWhatsAppUrl(BRAND.whatsapp.primary.number)
 * // → https://wa.me/59164544229?text=Hola%2C%20me...
 */
export function buildWhatsAppUrl(number: string, message?: string): string {
  const msg = message ?? BRAND.defaultWhatsAppMessage;
  return `https://wa.me/${number}?text=${msg}`;
}
