import type { CollectionConfig } from 'payload'

import { admin, authenticated, readPublished } from './access'

export const Faq: CollectionConfig = {
  slug: 'faq',
  labels: { singular: 'Pregunta', plural: 'Preguntas' },
  admin: {
    group: 'Home',
    useAsTitle: 'pregunta',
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
      admin: { description: 'ID de negocio, p.ej. faq-001 — no editable tras crear' },
      access: { update: () => false },
    },
    {
      name: 'pregunta',
      type: 'text',
      required: true,
      label: 'Pregunta',
    },
    {
      name: 'respuesta',
      type: 'textarea',
      required: true,
      label: 'Respuesta',
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden',
      admin: { step: 1 },
    },
  ],
}
