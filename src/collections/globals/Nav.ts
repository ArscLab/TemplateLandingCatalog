import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'
import { revalidateGlobalOnChange } from '../../lib/revalidation'

export const Nav: GlobalConfig = {
  slug: 'nav',
  label: 'Navegación',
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
      label: 'Items del menú',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Etiqueta',
        },
        {
          name: 'href',
          type: 'text',
          required: true,
          label: 'Enlace',
        },
      ],
    },
    {
      name: 'legales',
      type: 'array',
      required: true,
      label: 'Items legales',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Etiqueta',
        },
        {
          name: 'href',
          type: 'text',
          required: true,
          label: 'Enlace',
        },
      ],
    },
    {
      name: 'ctaWhatsapp',
      type: 'text',
      required: true,
      label: 'CTA WhatsApp',
      admin: { description: 'Botón de consulta por WhatsApp' },
    },
  ],
}
