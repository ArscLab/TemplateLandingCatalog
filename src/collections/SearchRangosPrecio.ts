import type { CollectionConfig } from 'payload'

import { admin, authenticated } from './access'

export const SearchRangosPrecio: CollectionConfig = {
  slug: 'searchRangosPrecio',
  labels: { singular: 'Rango de precio', plural: 'Rangos de precio' },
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
      name: 'precioMin',
      type: 'number',
      label: 'Precio mínimo',
    },
    {
      name: 'precioMax',
      type: 'number',
      label: 'Precio máximo',
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden',
      admin: { step: 1 },
    },
  ],
}
