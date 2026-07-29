import type { CollectionConfig } from 'payload'

import { admin, authenticated, readPublished } from './access'

export const Features: CollectionConfig = {
  slug: 'features',
  labels: { singular: 'Feature', plural: 'Features' },
  admin: {
    group: 'Home',
    useAsTitle: 'titulo',
  },
  versions: { drafts: true },
  access: {
    read: readPublished,
    create: authenticated,
    update: authenticated,
    delete: admin,
  },
  fields: [
    {
      name: 'codigo',
      type: 'text',
      required: true,
      unique: true,
      label: 'Código',
      admin: { description: 'ID de negocio, p.ej. feat-001 — no editable tras crear' },
      access: { update: () => false },
    },
    {
      name: 'icono',
      type: 'text',
      required: true,
      label: 'Icono',
      admin: { description: 'Nombre exacto del icono de lucide-react, p.ej. RefreshCw' },
    },
    {
      name: 'titulo',
      type: 'text',
      required: true,
      label: 'Título',
    },
    {
      name: 'texto',
      type: 'textarea',
      required: true,
      label: 'Texto',
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden',
      admin: { step: 1 },
    },
  ],
}
