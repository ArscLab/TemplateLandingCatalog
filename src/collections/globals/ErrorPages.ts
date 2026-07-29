import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'

export const ErrorPages: GlobalConfig = {
  slug: 'errorPages',
  label: 'Páginas de Error',
  admin: {
    group: 'Textos del sitio',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      name: 'notFoundTitulo',
      type: 'text',
      required: true,
      label: 'Not Found Título',
    },
    {
      name: 'notFoundTexto',
      type: 'textarea',
      required: true,
      label: 'Not Found Texto',
    },
    {
      name: 'errorBoundaryTexto',
      type: 'textarea',
      required: true,
      label: 'Error Boundary Texto',
      admin: { description: 'Editable solo por despliegue — pantalla de error del cliente' },
    },
    {
      name: 'volverAlInicio',
      type: 'text',
      required: true,
      label: 'Volver al Inicio',
    },
  ],
}
