import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'
import { revalidateGlobalOnChange } from '../../lib/revalidation'

export const Site: GlobalConfig = {
  slug: 'site',
  label: 'Sitio',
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
      name: 'nombre',
      type: 'text',
      required: true,
      label: 'Nombre',
      admin: { description: 'Nombre comercial del sitio' },
    },
    {
      name: 'claim',
      type: 'text',
      required: true,
      label: 'Claim',
      admin: { description: 'Claim / tagline' },
    },
    {
      name: 'whatsappNumero',
      type: 'text',
      required: true,
      label: 'Número WhatsApp',
      admin: { description: 'Número con código país, solo dígitos' },
      validate: (val: any) => /^\d{8,15}$/.test(val) || 'Solo dígitos con código país (8-15 caracteres)',
    },
    {
      name: 'whatsappMensajeBase',
      type: 'textarea',
      required: true,
      label: 'Mensaje WhatsApp',
      admin: { description: 'Plantilla del mensaje. Usa {modelo} y {id} como marcadores' },
    },
    {
      name: 'email',
      type: 'text',
      required: true,
      label: 'Email',
      validate: (val: any) => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Email inválido'
        return true
      },
    },
    {
      name: 'telefono',
      type: 'text',
      required: true,
      label: 'Teléfono',
    },
    {
      name: 'direccion',
      type: 'text',
      required: true,
      label: 'Dirección',
    },
    {
      name: 'horarios',
      type: 'text',
      required: true,
      label: 'Horarios',
    },
    {
      name: 'redes',
      type: 'array',
      label: 'Redes sociales',
      admin: { description: 'Vacío por defecto' },
      fields: [
        {
          name: 'nombre',
          type: 'text',
          required: true,
          label: 'Nombre',
        },
        {
          name: 'url',
          type: 'text',
          required: true,
          label: 'URL',
        },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      required: true,
      label: 'SEO',
      fields: [
        {
          name: 'ogClaim',
          type: 'text',
          required: true,
          label: 'OG Claim',
        },
        {
          name: 'metaHomeTitulo',
          type: 'text',
          required: true,
          label: 'Meta Home Título',
        },
        {
          name: 'metaHomeDescripcion',
          type: 'textarea',
          required: true,
          label: 'Meta Home Descripción',
        },
        {
          name: 'metaCatalogoTitulo',
          type: 'text',
          required: true,
          label: 'Meta Catálogo Título',
        },
        {
          name: 'metaCatalogoDescripcion',
          type: 'textarea',
          required: true,
          label: 'Meta Catálogo Descripción',
        },
        {
          name: 'metaDetalleTitulo',
          type: 'text',
          required: true,
          label: 'Meta Detalle Título',
          admin: { description: 'Patrón con {modelo} {anio}' },
        },
        {
          name: 'metaDetalleDescripcion',
          type: 'textarea',
          required: true,
          label: 'Meta Detalle Descripción',
          admin: { description: 'Patrón con {modelo} {anio} {km} {transmision}' },
        },
        {
          name: 'metaGraciasTitulo',
          type: 'text',
          required: true,
          label: 'Meta Gracias Título',
        },
        {
          name: 'metaGraciasDescripcion',
          type: 'text',
          required: true,
          label: 'Meta Gracias Descripción',
        },
        {
          name: 'metaPrivacidadTitulo',
          type: 'text',
          required: true,
          label: 'Meta Privacidad Título',
        },
        {
          name: 'metaTerminosTitulo',
          type: 'text',
          required: true,
          label: 'Meta Términos Título',
        },
      ],
    },
  ],
}
