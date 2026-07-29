import type { CollectionConfig, Where } from 'payload'

import { admin, authenticated } from './access'
import { leadsToCsv } from '../lib/leadsCsv'

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Lead', plural: 'Leads' },
  admin: {
    group: 'Contactos',
    useAsTitle: 'nombre',
    defaultColumns: ['formType', 'nombre', 'telefono', 'status', 'createdAt'],
    // Búsqueda rápida de la barra superior; los filtros por formType/status/
    // createdAt se aplican desde el panel "Filtros" (where en la URL).
    listSearchableFields: ['nombre', 'telefono', 'email', 'vehiculoInteres', 'marcaAuto', 'modeloAuto'],
    components: {
      // Botón de export CSV: hoja cliente, solo visible con sesión.
      beforeListTable: ['@/components/admin/ExportLeadsButton#ExportLeadsButton'],
    },
  },
  timestamps: true,
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: admin,
  },
  endpoints: [
    {
      // Export CSV protegido DENTRO de (payload): /api/leads/export-csv.
      // Respeta los filtros activos (?where[...]) de la vista lista.
      path: '/export-csv',
      method: 'get',
      handler: async (req) => {
        // Solo autenticados (admin o editor, matriz §1.12). Nunca ruta pública.
        if (!req.user) {
          return new Response('No autorizado', { status: 403 })
        }
        const where = req.query?.where as Where | undefined
        const { docs } = await req.payload.find({
          collection: 'leads',
          depth: 0,
          limit: 0,
          pagination: false,
          sort: '-createdAt',
          req,
          ...(where ? { where } : {}),
        })
        // BOM (﻿) para que Excel reconozca UTF-8.
        const csv = `﻿${leadsToCsv(docs)}`
        const stamp = new Date().toISOString().slice(0, 10)
        return new Response(csv, {
          status: 200,
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="leads-${stamp}.csv"`,
          },
        })
      },
    },
  ],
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
