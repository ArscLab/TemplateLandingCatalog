import { z } from "zod";

export type Lead = {
  form_type: "contacto" | "tasacion";
  nombre: string;
  telefono: string;
  email?: string;
  mensaje?: string;
  vehiculoInteres?: string;
  marcaAuto?: string;
  modeloAuto?: string;
  anioAuto?: number;
  kmAuto?: number;
  privacidad: boolean;
  createdAt: string;
  userAgent?: string;
};

export const leadContactoSchema = z.object({
  nombre: z.string().min(2).max(60),
  telefono: z.string().regex(/^[\d\s+]+$/).min(7).max(20),
  email: z.string().email().optional().or(z.literal("")),
  mensaje: z.string().min(5).max(600),
  privacidad: z.literal(true),
  website: z.literal("").optional(),
});

export const leadTasacionSchema = z.object({
  nombre: z.string().min(2).max(60),
  telefono: z.string().regex(/^[\d\s+]+$/).min(7).max(20),
  marcaAuto: z.string().min(2).max(40),
  modeloAuto: z.string().min(1).max(60),
  anioAuto: z.number().int().min(1990).max(2026),
  kmAuto: z.number().int().min(0).max(1000000),
  privacidad: z.literal(true),
  website: z.literal("").optional(),
});

export type LeadContacto = z.infer<typeof leadContactoSchema>;
export type LeadTasacion = z.infer<typeof leadTasacionSchema>;

/* SEC-08 — CTA de contacto (home). El envío real (Server Action) llega en el
   prompt 15; acá sólo el copy del bloque y las labels del placeholder visual. */
export const contactoCtaTitulo = "¿Tienes una consulta?"; // TXT-070
export const contactoCtaSubtitulo =
  "Déjanos tus datos y te contactamos, o escríbenos directo por WhatsApp."; // TXT-071
export const contactoCtaAlternativa = "o escríbenos por WhatsApp"; // TXT-072

export const frmLabelNombre = "Nombre"; // TXT-073
export const frmLabelTelefono = "Teléfono"; // TXT-075
export const frmLabelEmail = "Email (opcional)"; // TXT-077
export const frmLabelMensaje = "Mensaje"; // TXT-079
export const frmLabelPrivacidad = "Acepto la política de privacidad."; // TXT-085
export const frmBotonContacto = "Enviar consulta"; // TXT-089

/* /gracias — confirmación de lead (mismo mensaje para form_type "contacto" y
   "tasacion": el guion no define una variante por tipo). */
export const graciasTitulo = "¡Gracias por tu consulta!"; // TXT-107
export const graciasTexto = "Recibimos tus datos. Un asesor te contactará muy pronto."; // TXT-108
export const graciasCta = "Seguir viendo autos"; // TXT-109
