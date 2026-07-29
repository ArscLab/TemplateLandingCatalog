import type { CollectionConfig } from 'payload'

import { admin, authenticated } from './access'

const MAX_FILESIZE_BYTES = 4 * 1024 * 1024

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Archivo', plural: 'Archivos' },
  admin: { group: 'Sistema' },
  access: {
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: admin,
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },
  hooks: {
    beforeValidate: [
      ({ req }) => {
        if (req.file && req.file.size > MAX_FILESIZE_BYTES) {
          throw new Error('El archivo supera el tamaño máximo permitido (4MB).')
        }
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Texto alternativo',
    },
  ],
}
