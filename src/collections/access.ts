import type { Access } from 'payload'

/** Cualquier usuario autenticado (rol admin o editor). */
export const authenticated: Access = ({ req }) => Boolean(req.user)

/** Solo administradores. */
export const admin: Access = ({ req }) => req.user?.role === 'admin'

/**
 * Público en general, pero solo ve documentos publicados (`_status: 'published'`).
 * Los usuarios autenticados ven también los borradores.
 * Requiere `versions: { drafts: true }` en la colección.
 */
export const readPublished: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}
