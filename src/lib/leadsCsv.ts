import type { Lead } from '../payload-types'

/**
 * Columnas del export CSV de leads (paso 035, prompt 14).
 * El orden y las claves son el contrato del archivo descargado.
 */
export const LEAD_CSV_COLUMNS = [
  'formType',
  'nombre',
  'telefono',
  'email',
  'mensaje',
  'marcaAuto',
  'modeloAuto',
  'anioAuto',
  'kmAuto',
  'status',
  'createdAt',
] as const satisfies readonly (keyof Lead)[]

/** Escapa un valor a un campo CSV RFC-4180: entrecomilla si hay `,` `"` o saltos. */
function escapeCsvField(value: unknown): string {
  if (value === null || value === undefined) return ''
  const raw = String(value)
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

/**
 * Serializa una lista de leads a un CSV con `LEAD_CSV_COLUMNS` como cabecera.
 * Corre del lado servidor (endpoint protegido dentro de `(payload)`).
 */
export function leadsToCsv(docs: Lead[]): string {
  const header = LEAD_CSV_COLUMNS.join(',')
  const rows = docs.map((doc) =>
    LEAD_CSV_COLUMNS.map((col) => escapeCsvField(doc[col])).join(','),
  )
  // CRLF: mejor compatibilidad con Excel; BOM lo añade el endpoint.
  return [header, ...rows].join('\r\n')
}
