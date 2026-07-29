import type { CollectionConfig } from 'payload'

import { admin, authenticated } from './access'

export const Steps: CollectionConfig = {
  slug: 'steps',
  labels: { singular: 'Paso', plural: 'Pasos' },
  admin: {
    group: 'Home',
    useAsTitle: 'titulo',
  },
  access: {
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: admin,
  },
  fields: [
    {
      name: 'numero',
      type: 'number',
      required: true,
      label: 'Número',
    },
    {
      name: 'icono',
      type: 'text',
      required: true,
      label: 'Icono',
      admin: { description: 'Nombre exacto del icono de lucide-react, p.ej. CheckCircle' },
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
