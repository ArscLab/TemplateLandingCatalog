"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { mkdir, appendFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { ZodError } from "zod";
import {
  leadContactoSchema,
  leadTasacionSchema,
  frmErrNombre,
  frmErrTelefono,
  frmErrEmail,
  frmErrRequerido,
  frmErrPrivacidad,
  frmErrAnio,
  frmErrKm,
  frmErrorBanner,
  type Lead,
} from "@/content/leads";
import { trackEvent } from "@/lib/analytics";

/* LIB — Server Actions de leads (FRM-01 contacto / FRM-02 tasación).
   Mutación segura por Server Action (ARQUITECTURA.md §5): validación con zod
   (espejo de la validación cliente), honeypot anti-bot, append a un JSONL local
   y redirect a /gracias. NUNCA envía a un endpoint externo ni a /api propia. */

// Nota: un módulo "use server" sólo puede exportar funciones async. Los tipos
// (borrados en compilación) están permitidos; el estado inicial vive en cada
// formulario cliente, no acá.
export type FieldErrors = Record<string, string>;
export type FormState = { ok: boolean; errors?: FieldErrors; formError?: string };

/** Mensaje de error por campo (el mismo se muestra caiga la regla que caiga). */
const CONTACTO_ERRORS: FieldErrors = {
  nombre: frmErrNombre,
  telefono: frmErrTelefono,
  email: frmErrEmail,
  mensaje: frmErrRequerido,
  privacidad: frmErrPrivacidad,
};

const TASACION_ERRORS: FieldErrors = {
  nombre: frmErrNombre,
  telefono: frmErrTelefono,
  marcaAuto: frmErrRequerido,
  modeloAuto: frmErrRequerido,
  anioAuto: frmErrAnio,
  kmAuto: frmErrKm,
  privacidad: frmErrPrivacidad,
};

/** Colapsa los issues de zod a un mensaje por campo (el primero por path). */
function mapErrors(error: ZodError, messages: FieldErrors): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = messages[key] ?? frmErrRequerido;
  }
  return out;
}

/** Empty string → NaN para que `z.number()` rechace campos numéricos vacíos. */
function toNumber(value: FormDataEntryValue | null): number {
  const trimmed = String(value ?? "").trim();
  return trimmed === "" ? Number.NaN : Number(trimmed);
}

/**
 * Persiste un lead. Fase 1: append a un JSONL local (mkdir recursivo antes).
 * Fase 2: reemplazar por `await payload.create({ collection: "leads", data: lead })`.
 */
async function appendLead(lead: Lead): Promise<void> {
  const file = process.env.LEADS_FILE ?? "data/leads.jsonl";
  await mkdir(dirname(file), { recursive: true });
  await appendFile(file, JSON.stringify(lead) + "\n", "utf8");
}

async function currentUserAgent(): Promise<string | undefined> {
  return (await headers()).get("user-agent") ?? undefined;
}

export async function submitContacto(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const honeypot = String(formData.get("website") ?? "");
  // Honeypot lleno → bot: éxito silencioso, sin escribir ni dar pistas.
  if (honeypot !== "") redirect("/gracias?tipo=contacto");

  const raw = {
    nombre: String(formData.get("nombre") ?? "").trim(),
    telefono: String(formData.get("telefono") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    mensaje: String(formData.get("mensaje") ?? "").trim(),
    privacidad: formData.get("privacidad") === "on",
    website: honeypot,
  };

  const parsed = leadContactoSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: mapErrors(parsed.error, CONTACTO_ERRORS) };
  }

  const userAgent = await currentUserAgent();
  const lead: Lead = {
    form_type: "contacto",
    nombre: parsed.data.nombre,
    telefono: parsed.data.telefono,
    mensaje: parsed.data.mensaje,
    privacidad: true,
    createdAt: new Date().toISOString(),
    ...(parsed.data.email ? { email: parsed.data.email } : {}),
    ...(userAgent ? { userAgent } : {}),
  };

  try {
    await appendLead(lead);
  } catch {
    return { ok: false, formError: frmErrorBanner };
  }

  trackEvent("lead_submit", { form_type: "contacto" });
  // redirect() lanza NEXT_REDIRECT a propósito: fuera del try para no tragarlo.
  redirect("/gracias?tipo=contacto");
}

export async function submitTasacion(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const honeypot = String(formData.get("website") ?? "");
  if (honeypot !== "") redirect("/gracias?tipo=tasacion");

  const raw = {
    nombre: String(formData.get("nombre") ?? "").trim(),
    telefono: String(formData.get("telefono") ?? "").trim(),
    marcaAuto: String(formData.get("marcaAuto") ?? "").trim(),
    modeloAuto: String(formData.get("modeloAuto") ?? "").trim(),
    anioAuto: toNumber(formData.get("anioAuto")),
    kmAuto: toNumber(formData.get("kmAuto")),
    privacidad: formData.get("privacidad") === "on",
    website: honeypot,
  };

  const parsed = leadTasacionSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: mapErrors(parsed.error, TASACION_ERRORS) };
  }

  const userAgent = await currentUserAgent();
  const lead: Lead = {
    form_type: "tasacion",
    nombre: parsed.data.nombre,
    telefono: parsed.data.telefono,
    marcaAuto: parsed.data.marcaAuto,
    modeloAuto: parsed.data.modeloAuto,
    anioAuto: parsed.data.anioAuto,
    kmAuto: parsed.data.kmAuto,
    privacidad: true,
    createdAt: new Date().toISOString(),
    ...(userAgent ? { userAgent } : {}),
  };

  try {
    await appendLead(lead);
  } catch {
    return { ok: false, formError: frmErrorBanner };
  }

  trackEvent("lead_submit", { form_type: "tasacion" });
  redirect("/gracias?tipo=tasacion");
}
