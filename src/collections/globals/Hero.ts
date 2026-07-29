import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'
import { revalidateGlobalOnChange } from '../../lib/revalidation'

export const Hero: GlobalConfig = {
  slug: 'hero',
  label: 'Hero',
  admin: {
    group: 'Textos del sitio',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateGlobalOnChange([{ path: '/', type: 'layout' }])],
  },
  fields: [
    {
      name: 'badge',
      type: 'text',
      required: true,
      label: 'Badge',
    },
    {
      name: 'headline',
      type: 'text',
      required: true,
      label: 'Headline',
    },
    {
      name: 'subheadline',
      type: 'textarea',
      required: true,
      label: 'Subheadline',
    },
    {
      name: 'ctaPrimario',
      type: 'text',
      required: true,
      label: 'CTA Primario',
    },
    {
      name: 'ctaSecundario',
      type: 'text',
      required: true,
      label: 'CTA Secundario',
    },
    {
      name: 'vehiculoDestacado',
      type: 'relationship',
      relationTo: 'vehiculos',
      required: true,
      label: 'Vehículo Destacado',
    },
    {
      name: 'quickSearch',
      type: 'group',
      required: true,
      label: 'Búsqueda Rápida',
      fields: [
        {
          name: 'marca',
          type: 'text',
          required: true,
          label: 'Marca',
        },
        {
          name: 'anio',
          type: 'text',
          required: true,
          label: 'Año',
        },
        {
          name: 'precio',
          type: 'text',
          required: true,
          label: 'Precio',
        },
        {
          name: 'boton',
          type: 'text',
          required: true,
          label: 'Botón',
        },
        {
          name: 'marcaPlaceholder',
          type: 'text',
          required: true,
          label: 'Placeholder Marca',
        },
        {
          name: 'anioPlaceholder',
          type: 'text',
          required: true,
          label: 'Placeholder Año',
        },
        {
          name: 'precioPlaceholder',
          type: 'text',
          required: true,
          label: 'Placeholder Precio',
        },
      ],
    },
  ],
}
