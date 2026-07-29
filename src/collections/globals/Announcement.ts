import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'
import { revalidateGlobalOnChange } from '../../lib/revalidation'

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
  hooks: {
    afterChange: [revalidateGlobalOnChange([{ path: '/', type: 'layout' }])],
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
