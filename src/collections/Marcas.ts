import type { CollectionConfig } from 'payload'

import { admin, authenticated } from './access'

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
