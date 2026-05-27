/**
 * ALMA / FERCRI — Central Brand & Contact Configuration
 * =====================================================
 * Edit this file to update contacts and branding across
 * the entire application. Changes here propagate everywhere.
 *
 * Protected identity: "Liderazgo Científico" — Santa Cruz, Bolivia
 */

export const BRAND = {
  name: "FERCRI",
  fullName: "FERCRI Mentor & Consultor",
  tagline: "Liderazgo Científico",
  location: "Santa Cruz, Bolivia",
  doctor: "Dr. (c) Fernando Cristian",
  doctorShort: "Dr. (c) Cristofer",
  title: "Psicólogo Clínico y Profesor Universitario",
  experience: "25 años de experiencia",
  description:
    "Plataforma profesional de psicología clínica, mentoría y crecimiento personal liderada por el Dr. Fernando Cristian — Psicólogo Clínico y Profesor Universitario con 25 años de experiencia.",
  copyright: "FERCRI - Todos los Derechos Reservados | Patente de Biofeedback en Trámite",
  patent: "Bajo Supervisión del Dr. (c) Cristofer — Científico de la Salud Mental Global Digital",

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

  email: "contacto@fercri.com",
  responseTime: "En menos de 24 horas hábiles",
  modality: "Sesiones online para todo el mundo",

  defaultWhatsAppMessage: encodeURIComponent(
    "Hola, me gustaría agendar una sesión de psicología o mentoría profesional",
  ),
} as const;

export function buildWhatsAppUrl(number: string, message?: string): string {
  const msg = message ?? BRAND.defaultWhatsAppMessage;
  return `https://wa.me/${number}?text=${msg}`;
}

export function getApiBase(): string {
  return (import.meta.env.VITE_API_URL as string | undefined) ?? "";
}
