import type { CollectionConfig } from 'payload'

import { admin, authenticated, readPublished } from './access'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Testimonio', plural: 'Testimonios' },
  admin: {
    group: 'Home',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'ubicacion', 'rating'],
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
      admin: { description: 'ID de negocio, p.ej. test-001 — no editable tras crear' },
      access: { update: () => false },
    },
    {
      name: 'nombre',
      type: 'text',
      required: true,
      label: 'Nombre',
    },
    {
      name: 'ubicacion',
      type: 'text',
      required: true,
      label: 'Ubicación',
    },
    {
      name: 'texto',
      type: 'textarea',
      required: true,
      label: 'Texto',
    },
    {
      name: 'avatarSeed',
      type: 'text',
      required: true,
      label: 'Avatar Seed',
      admin: { description: 'Semilla para generar avatar, p.ej. nombre o email' },
    },
    {
      name: 'rating',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
      label: 'Calificación',
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden',
      admin: { step: 1 },
    },
  ],
}
