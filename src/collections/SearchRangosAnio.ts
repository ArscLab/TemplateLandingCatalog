import type { CollectionConfig } from 'payload'

import { admin, authenticated } from './access'

export const SearchRangosAnio: CollectionConfig = {
  slug: 'searchRangosAnio',
  labels: { singular: 'Rango de año', plural: 'Rangos de año' },
  admin: { group: 'Catálogo', useAsTitle: 'label' },
  access: {
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: admin,
  },
  fields: [
    {
      name: 'value',
      type: 'text',
      required: true,
      unique: true,
      label: 'Valor',
      admin: { readOnly: true, description: 'Mapea a filterVehiculos — no editar' },
    },
    {
      name: 'label',
      type: 'text',
      required: true,
      label: 'Etiqueta',
    },
    {
      name: 'anioMin',
      type: 'number',
      label: 'Año mínimo',
    },
    {
      name: 'anioMax',
      type: 'number',
      label: 'Año máximo',
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden',
      admin: { step: 1 },
    },
  ],
}
