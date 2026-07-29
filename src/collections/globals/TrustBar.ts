import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'
import { revalidateGlobalOnChange } from '../../lib/revalidation'

export const TrustBar: GlobalConfig = {
  slug: 'trustBar',
  label: 'Barra de confianza',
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
      name: 'items',
      type: 'array',
      required: true,
      label: 'Estadísticas',
      fields: [
        {
          name: 'valor',
          type: 'number',
          required: true,
          label: 'Valor',
        },
        {
          name: 'sufijo',
          type: 'text',
          label: 'Sufijo',
          admin: { description: 'Opcional, p.ej. "+" o "%"' },
        },
        {
          name: 'etiqueta',
          type: 'text',
          required: true,
          label: 'Etiqueta',
        },
      ],
    },
  ],
}
