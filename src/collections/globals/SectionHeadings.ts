import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'
import { revalidateGlobalOnChange } from '../../lib/revalidation'

export const SectionHeadings: GlobalConfig = {
  slug: 'sectionHeadings',
  label: 'Encabezados de sección',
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
      name: 'featuresTitulo',
      type: 'text',
      required: true,
      label: 'Features Título',
    },
    {
      name: 'stepsTitulo',
      type: 'text',
      required: true,
      label: 'Steps Título',
    },
    {
      name: 'testimonialsTitulo',
      type: 'text',
      required: true,
      label: 'Testimonials Título',
    },
    {
      name: 'faqTitulo',
      type: 'text',
      required: true,
      label: 'FAQ Título',
    },
    {
      name: 'catalogoDestacadoTitulo',
      type: 'text',
      required: true,
      label: 'Catálogo Destacado Título',
    },
    {
      name: 'catalogoDestacadoLink',
      type: 'text',
      required: true,
      label: 'Catálogo Destacado Link',
    },
    {
      name: 'catalogoDestacadoVacio',
      type: 'textarea',
      required: true,
      label: 'Catálogo Destacado Vacío',
    },
    {
      name: 'catalogoTitulo',
      type: 'text',
      required: true,
      label: 'Catálogo Título',
    },
    {
      name: 'relacionadosTitulo',
      type: 'text',
      required: true,
      label: 'Relacionados Título',
    },
    {
      name: 'contactoCtaTitulo',
      type: 'text',
      required: true,
      label: 'Contacto CTA Título',
    },
    {
      name: 'contactoCtaSubtitulo',
      type: 'textarea',
      required: true,
      label: 'Contacto CTA Subtítulo',
    },
    {
      name: 'contactoCtaAlternativa',
      type: 'text',
      required: true,
      label: 'Contacto CTA Alternativa',
    },
    {
      name: 'tasacionTitulo',
      type: 'text',
      required: true,
      label: 'Tasación Título',
    },
    {
      name: 'tasacionSubtitulo',
      type: 'textarea',
      required: true,
      label: 'Tasación Subtítulo',
    },
  ],
}
