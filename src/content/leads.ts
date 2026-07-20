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
