import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'

export const Announcement: GlobalConfig = {
  slug: 'announcement',
  label: 'Anuncio',
  admin: {
    group: 'Textos del sitio',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      name: 'activo',
      type: 'checkbox',
      required: true,
      label: 'Activo',
      defaultValue: true,
      admin: { description: 'Mostrar la barra de anuncio' },
    },
    {
      name: 'texto',
      type: 'text',
      required: true,
      label: 'Texto',
    },
  ],
}
