import type { CollectionConfig } from 'payload'

import { admin, authenticated } from './access'
import { revalidateOnPublish, revalidateOnDelete } from '../lib/revalidation'

// Mapa de revalidación (CDD §4): vehiculos/marcas -> home + catálogo + detalle.
const MARCAS_REVALIDATE_TARGETS = [
  { path: '/' },
  { path: '/vehiculos' },
  { path: '/vehiculos/[slug]', type: 'page' as const },
]

export const Marcas: CollectionConfig = {
  slug: 'marcas',
  labels: { singular: 'Marca', plural: 'Marcas' },
  admin: { group: 'Catálogo', useAsTitle: 'nombre' },
  access: {
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: admin,
  },
  hooks: {
    // `marcas` no tiene `versions.drafts` (siempre pública) — revalida en cada cambio.
    afterChange: [revalidateOnPublish(MARCAS_REVALIDATE_TARGETS)],
    afterDelete: [revalidateOnDelete(MARCAS_REVALIDATE_TARGETS)],
  },
  fields: [
    {
      name: 'codigo',
      type: 'text',
      required: true,
      unique: true,
      label: 'Código',
      admin: { description: 'Código de negocio — no editable tras crear' },
      access: { update: () => false },
    },
    {
      name: 'nombre',
      type: 'text',
      required: true,
      label: 'Nombre',
    },
    {
      name: 'logoSeed',
      type: 'text',
      required: true,
      label: 'Seed del logo',
      admin: { description: 'Seed del logo por código' },
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden',
      admin: { step: 1 },
    },
  ],
}
