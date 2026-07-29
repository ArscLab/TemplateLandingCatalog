import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'
import { revalidateGlobalOnChange } from '../../lib/revalidation'

export const Legal: GlobalConfig = {
  slug: 'legal',
  label: 'Legal',
  admin: {
    group: 'Textos del sitio',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateGlobalOnChange([{ path: '/privacidad' }, { path: '/terminos' }])],
  },
  fields: [
    {
      name: 'actualizadoLabel',
      type: 'text',
      required: true,
      label: 'Etiqueta de actualización',
      admin: { description: 'P.ej. "Última actualización"' },
    },
    {
      name: 'privacidad',
      type: 'group',
      required: true,
      label: 'Privacidad',
      fields: [
        {
          name: 'titulo',
          type: 'text',
          required: true,
          label: 'Título',
        },
        {
          name: 'actualizado',
          type: 'text',
          required: true,
          label: 'Fecha de actualización',
          admin: { description: 'Fecha ISO, p.ej. 2026-06-01' },
        },
        {
          name: 'cuerpo',
          type: 'array',
          required: true,
          label: 'Cuerpo',
          fields: [
            {
              name: 'parrafo',
              type: 'textarea',
              required: true,
              label: 'Párrafo',
            },
          ],
        },
      ],
    },
    {
      name: 'terminos',
      type: 'group',
      required: true,
      label: 'Términos de uso',
      fields: [
        {
          name: 'titulo',
          type: 'text',
          required: true,
          label: 'Título',
        },
        {
          name: 'actualizado',
          type: 'text',
          required: true,
          label: 'Fecha de actualización',
          admin: { description: 'Fecha ISO, p.ej. 2026-06-01' },
        },
        {
          name: 'cuerpo',
          type: 'array',
          required: true,
          label: 'Cuerpo',
          fields: [
            {
              name: 'parrafo',
              type: 'textarea',
              required: true,
              label: 'Párrafo',
            },
          ],
        },
      ],
    },
  ],
}
