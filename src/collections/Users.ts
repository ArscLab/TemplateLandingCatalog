import type { CollectionConfig } from 'payload'

import { admin, authenticated, selfOrAdmin } from './access'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  labels: { singular: 'Usuario', plural: 'Usuarios' },
  admin: { group: 'Sistema', useAsTitle: 'name' },
  // Matriz §1.12 — admin: full; editor: read authenticated, solo edita su perfil.
  access: {
    read: authenticated,
    create: admin,
    update: selfOrAdmin,
    delete: admin,
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Nombre' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Administrador', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      label: 'Rol',
    },
  ],
}
