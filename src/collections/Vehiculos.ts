import type { CollectionConfig } from 'payload'

import { admin, authenticated, readPublished } from './access'
import { revalidateOnPublish, revalidateOnDelete } from '../lib/revalidation'

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/

// Mapa de revalidación (CDD §4): vehiculos/marcas -> home + catálogo + detalle.
const VEHICULOS_REVALIDATE_TARGETS = [
  { path: '/' },
  { path: '/vehiculos' },
  { path: '/vehiculos/[slug]', type: 'page' as const },
]

export const Vehiculos: CollectionConfig = {
  slug: 'vehiculos',
  labels: { singular: 'Vehículo', plural: 'Vehículos' },
  admin: {
    group: 'Catálogo',
    useAsTitle: 'modelo',
    defaultColumns: ['modelo', 'marca', 'anio', 'precio', 'estado', 'destacado', '_status'],
  },
  versions: { drafts: true },
  access: {
    read: readPublished,
    create: authenticated,
    update: authenticated,
    delete: admin,
  },
  hooks: {
    // `hero.vehiculoDestacado` y "relacionados" viven en '/' y en el detalle
    // del propio vehículo/relacionados: ya cubiertos por estos targets.
    afterChange: [revalidateOnPublish(VEHICULOS_REVALIDATE_TARGETS)],
    afterDelete: [revalidateOnDelete(VEHICULOS_REVALIDATE_TARGETS)],
  },
  fields: [
    {
      name: 'codigo',
      type: 'text',
      required: true,
      unique: true,
      label: 'Código',
      admin: { description: 'ID de negocio, p.ej. v-001 — no editable tras crear' },
      access: { update: () => false },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Slug',
      admin: { description: 'Clave natural para rutas/seed' },
    },
    {
      name: 'marca',
      type: 'relationship',
      relationTo: 'marcas',
      required: true,
      label: 'Marca',
    },
    {
      name: 'modelo',
      type: 'text',
      required: true,
      label: 'Modelo',
    },
    {
      name: 'anio',
      type: 'number',
      required: true,
      min: 1990,
      max: 2100,
      label: 'Año',
    },
    {
      name: 'precio',
      type: 'number',
      required: true,
      min: 0,
      label: 'Precio',
    },
    {
      name: 'kilometraje',
      type: 'number',
      required: true,
      min: 0,
      label: 'Kilometraje',
    },
    {
      name: 'transmision',
      type: 'select',
      required: true,
      label: 'Transmisión',
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'Automática', value: 'automatica' },
      ],
    },
    {
      name: 'estado',
      type: 'select',
      required: true,
      defaultValue: 'disponible',
      label: 'Estado',
      options: [
        { label: 'Disponible', value: 'disponible' },
        { label: 'Reservado', value: 'reservado' },
        { label: 'Vendido', value: 'vendido' },
      ],
    },
    {
      name: 'combustible',
      type: 'select',
      required: true,
      label: 'Combustible',
      options: [
        { label: 'Nafta', value: 'nafta' },
        { label: 'Diésel', value: 'diesel' },
        { label: 'Híbrido', value: 'hibrido' },
        { label: 'Eléctrico', value: 'electrico' },
      ],
    },
    {
      name: 'descripcion',
      type: 'textarea',
      required: true,
      label: 'Descripción',
    },
    {
      name: 'galeria',
      type: 'array',
      required: true,
      minRows: 1,
      label: 'Galería',
      fields: [
        {
          name: 'seed',
          type: 'text',
          required: true,
          label: 'Seed',
        },
        {
          name: 'carroceria',
          type: 'select',
          required: true,
          label: 'Carrocería',
          options: [
            { label: 'Sedán', value: 'sedan' },
            { label: 'SUV', value: 'suv' },
            { label: 'Hatchback', value: 'hatchback' },
            { label: 'Pickup', value: 'pickup' },
            { label: 'Coupé', value: 'coupe' },
          ],
        },
        {
          name: 'color',
          type: 'text',
          required: true,
          label: 'Color',
          admin: { description: 'Color de la unidad — dato de contenido, no token de UI' },
          validate: (value: string | null | undefined) => {
            if (!value) return true
            return HEX_COLOR_REGEX.test(value) || 'El color debe ser un hex válido, ej. #1F6FEB'
          },
        },
        {
          name: 'alt',
          type: 'text',
          required: true,
          label: 'Texto alternativo',
        },
      ],
    },
    {
      name: 'destacado',
      type: 'checkbox',
      required: true,
      defaultValue: false,
      label: 'Destacado',
    },
    {
      name: 'fechaPublicado',
      type: 'date',
      required: true,
      label: 'Fecha de publicación',
      admin: { date: { displayFormat: 'dd/MM/yyyy' } },
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden',
      admin: { step: 1 },
    },
  ],
}
