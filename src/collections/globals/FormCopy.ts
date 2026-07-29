import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'
import { revalidateGlobalOnChange } from '../../lib/revalidation'

export const FormCopy: GlobalConfig = {
  slug: 'formCopy',
  label: 'Formularios',
  admin: {
    group: 'Textos del sitio',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  hooks: {
    // formCopy alimenta home (ContactCta/formularios) y /gracias.
    afterChange: [revalidateGlobalOnChange([{ path: '/', type: 'layout' }, { path: '/gracias' }])],
  },
  fields: [
    {
      name: 'frmLabelNombre',
      type: 'text',
      required: true,
      label: 'Label Nombre',
    },
    {
      name: 'frmPhNombre',
      type: 'text',
      required: true,
      label: 'Placeholder Nombre',
    },
    {
      name: 'frmLabelTelefono',
      type: 'text',
      required: true,
      label: 'Label Teléfono',
    },
    {
      name: 'frmPhTelefono',
      type: 'text',
      required: true,
      label: 'Placeholder Teléfono',
    },
    {
      name: 'frmLabelEmail',
      type: 'text',
      required: true,
      label: 'Label Email',
    },
    {
      name: 'frmPhEmail',
      type: 'text',
      required: true,
      label: 'Placeholder Email',
    },
    {
      name: 'frmLabelMensaje',
      type: 'text',
      required: true,
      label: 'Label Mensaje',
    },
    {
      name: 'frmLabelPrivacidad',
      type: 'text',
      required: true,
      label: 'Label Privacidad',
    },
    {
      name: 'frmErrNombre',
      type: 'text',
      required: true,
      label: 'Error Nombre',
    },
    {
      name: 'frmErrTelefono',
      type: 'text',
      required: true,
      label: 'Error Teléfono',
    },
    {
      name: 'frmErrEmail',
      type: 'text',
      required: true,
      label: 'Error Email',
    },
    {
      name: 'frmErrRequerido',
      type: 'text',
      required: true,
      label: 'Error Requerido',
    },
    {
      name: 'frmErrPrivacidad',
      type: 'text',
      required: true,
      label: 'Error Privacidad',
    },
    {
      name: 'frmErrAnio',
      type: 'text',
      required: true,
      label: 'Error Año',
    },
    {
      name: 'frmErrKm',
      type: 'text',
      required: true,
      label: 'Error KM',
    },
    {
      name: 'frmErrorBanner',
      type: 'text',
      required: true,
      label: 'Error Banner',
    },
    {
      name: 'frmBotonContacto',
      type: 'text',
      required: true,
      label: 'Botón Contacto',
    },
    {
      name: 'frmBotonEnviando',
      type: 'text',
      required: true,
      label: 'Botón Enviando',
    },
    {
      name: 'frmTriggerTasacion',
      type: 'text',
      required: true,
      label: 'Trigger Tasación',
    },
    {
      name: 'frmLabelMarcaAuto',
      type: 'text',
      required: true,
      label: 'Label Marca Auto',
    },
    {
      name: 'frmPhMarcaAuto',
      type: 'text',
      required: true,
      label: 'Placeholder Marca Auto',
    },
    {
      name: 'frmLabelModeloAuto',
      type: 'text',
      required: true,
      label: 'Label Modelo Auto',
    },
    {
      name: 'frmPhModeloAuto',
      type: 'text',
      required: true,
      label: 'Placeholder Modelo Auto',
    },
    {
      name: 'frmLabelAnioAuto',
      type: 'text',
      required: true,
      label: 'Label Año Auto',
    },
    {
      name: 'frmPhAnioAuto',
      type: 'text',
      required: true,
      label: 'Placeholder Año Auto',
    },
    {
      name: 'frmLabelKmAuto',
      type: 'text',
      required: true,
      label: 'Label KM Auto',
    },
    {
      name: 'frmPhKmAuto',
      type: 'text',
      required: true,
      label: 'Placeholder KM Auto',
    },
    {
      name: 'frmBotonTasacion',
      type: 'text',
      required: true,
      label: 'Botón Tasación',
    },
    {
      name: 'graciasTitulo',
      type: 'text',
      required: true,
      label: 'Gracias Título',
    },
    {
      name: 'graciasTexto',
      type: 'textarea',
      required: true,
      label: 'Gracias Texto',
    },
    {
      name: 'graciasCta',
      type: 'text',
      required: true,
      label: 'Gracias CTA',
    },
  ],
}
