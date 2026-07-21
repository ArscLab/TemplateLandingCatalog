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

/* FRM-01 — placeholders, mensajes de validación y estados (prompt 15). Todo el
   copy visible del formulario vive acá (contrato CMS-Ready). */
export const frmPhNombre = "Tu nombre"; // TXT-074
export const frmPhTelefono = "Tu número"; // TXT-076
export const frmPhEmail = "tucorreo@email.com"; // TXT-078
export const frmErrNombre = "Ingresa tu nombre (mínimo 2 caracteres)."; // TXT-080
export const frmErrTelefono = "Ingresa un teléfono válido."; // TXT-081
export const frmErrEmail = "Ingresa un email válido."; // TXT-082
export const frmErrRequerido = "Este campo es obligatorio."; // TXT-083
export const frmErrPrivacidad = "Debes aceptar la política de privacidad."; // TXT-083b
export const frmErrAnio = "Ingresa un año entre 1990 y 2026."; // TXT-083c
export const frmErrKm = "Ingresa un kilometraje válido."; // TXT-083d
export const frmErrorBanner = "No pudimos enviar tu consulta. Inténtalo de nuevo."; // TXT-084
export const frmBotonEnviando = "Enviando…"; // TXT-086

/* FRM-02 — tasación ("Vende tu auto"). El formulario vive en un modal (CMP-04)
   disparado desde SEC-08; ver CLAUDE.md §5 para la decisión de ubicación. */
export const tasacionTitulo = "Vende tu auto"; // TXT-133 — título del modal FRM-02
export const tasacionSubtitulo =
  "Contanos los datos de tu auto y un asesor te contactará con una estimación."; // copy del modal (CMS-Ready)
export const frmTriggerTasacion = "Vende tu auto"; // TXT-133 — botón que abre el modal
export const frmLabelMarcaAuto = "Marca de tu auto"; // TXT-087
export const frmPhMarcaAuto = "Ej: Toyota"; // TXT-088
export const frmLabelModeloAuto = "Modelo"; // TXT-089a
export const frmPhModeloAuto = "Ej: Corolla"; // TXT-089b
export const frmLabelAnioAuto = "Año"; // TXT-089c
export const frmPhAnioAuto = "2019";
export const frmLabelKmAuto = "Kilometraje"; // TXT-089d
export const frmPhKmAuto = "50000";
export const frmBotonTasacion = "Quiero vender mi auto"; // TXT-089e

/* /gracias — confirmación de lead (mismo mensaje para form_type "contacto" y
   "tasacion": el guion no define una variante por tipo). */
export const graciasTitulo = "¡Gracias por tu consulta!"; // TXT-107
export const graciasTexto = "Recibimos tus datos. Un asesor te contactará muy pronto."; // TXT-108
export const graciasCta = "Seguir viendo autos"; // TXT-109
