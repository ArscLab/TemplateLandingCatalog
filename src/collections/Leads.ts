import type { CollectionConfig } from 'payload'

import { admin, authenticated } from './access'

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Lead', plural: 'Leads' },
  admin: {
    group: 'Contactos',
    useAsTitle: 'nombre',
    defaultColumns: ['formType', 'nombre', 'telefono', 'status', 'createdAt'],
  },
  timestamps: true,
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: admin,
  },
  fields: [
    {
      name: 'formType',
      type: 'select',
      required: true,
      label: 'Tipo de Formulario',
      options: [
        { label: 'Contacto', value: 'contacto' },
        { label: 'Tasación', value: 'tasacion' },
      ],
    },
    {
      name: 'nombre',
      type: 'text',
      required: true,
      label: 'Nombre',
    },
    {
      name: 'telefono',
      type: 'text',
      required: true,
      label: 'Teléfono',
    },
    {
      name: 'email',
      type: 'email',
      label: 'Email',
    },
    {
      name: 'mensaje',
      type: 'textarea',
      label: 'Mensaje',
      admin: {
        condition: (data) => data.formType === 'contacto',
      },
    },
    {
      name: 'vehiculoInteres',
      type: 'text',
      label: 'Vehículo de Interés',
      admin: {
        condition: (data) => data.formType === 'contacto',
      },
    },
    {
      name: 'marcaAuto',
      type: 'text',
      label: 'Marca del Auto',
      admin: {
        condition: (data) => data.formType === 'tasacion',
      },
    },
    {
      name: 'modeloAuto',
      type: 'text',
      label: 'Modelo del Auto',
      admin: {
        condition: (data) => data.formType === 'tasacion',
      },
    },
    {
      name: 'anioAuto',
      type: 'number',
      label: 'Año del Auto',
      admin: {
        condition: (data) => data.formType === 'tasacion',
      },
    },
    {
      name: 'kmAuto',
      type: 'number',
      label: 'Kilómetros del Auto',
      admin: {
        condition: (data) => data.formType === 'tasacion',
      },
    },
    {
      name: 'privacidad',
      type: 'checkbox',
      required: true,
      label: 'Acepto la política de privacidad',
    },
    {
      name: 'userAgent',
      type: 'text',
      admin: {
        readOnly: true,
      },
      label: 'User Agent',
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'nuevo',
      label: 'Estado',
      options: [
        { label: 'Nuevo', value: 'nuevo' },
        { label: 'Contactado', value: 'contactado' },
        { label: 'Descartado', value: 'descartado' },
      ],
    },
  ],
}
