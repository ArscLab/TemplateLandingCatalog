import type { GlobalConfig } from 'payload'

import { authenticated } from '../access'

export const UiLabels: GlobalConfig = {
  slug: 'uiLabels',
  label: 'Etiquetas de UI',
  admin: {
    group: 'Textos del sitio',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      name: 'catalogoContador',
      type: 'text',
      required: true,
      label: 'Catálogo Contador',
      admin: { description: 'Token {n} se interpola en el RSC' },
    },
    {
      name: 'catalogoOrdenLabel',
      type: 'text',
      required: true,
      label: 'Catálogo Orden Label',
    },
    {
      name: 'catalogoFiltroVacio',
      type: 'textarea',
      required: true,
      label: 'Catálogo Filtro Vacío',
    },
    {
      name: 'catalogoLimpiarFiltros',
      type: 'text',
      required: true,
      label: 'Catálogo Limpiar Filtros',
    },
    {
      name: 'catalogoChipTodos',
      type: 'text',
      required: true,
      label: 'Catálogo Chip Todos',
    },
    {
      name: 'catalogoChipDisponibles',
      type: 'text',
      required: true,
      label: 'Catálogo Chip Disponibles',
    },
    {
      name: 'filtroLabels',
      type: 'group',
      required: true,
      label: 'Filtro Labels',
      fields: [
        {
          name: 'marca',
          type: 'text',
          required: true,
          label: 'Marca',
        },
        {
          name: 'estado',
          type: 'text',
          required: true,
          label: 'Estado',
        },
        {
          name: 'transmision',
          type: 'text',
          required: true,
          label: 'Transmisión',
        },
      ],
    },
    {
      name: 'estadoLabels',
      type: 'group',
      required: true,
      label: 'Estado Labels',
      fields: [
        {
          name: 'disponible',
          type: 'text',
          required: true,
          label: 'Disponible',
        },
        {
          name: 'reservado',
          type: 'text',
          required: true,
          label: 'Reservado',
        },
        {
          name: 'vendido',
          type: 'text',
          required: true,
          label: 'Vendido',
        },
      ],
    },
    {
      name: 'transmisionLabels',
      type: 'group',
      required: true,
      label: 'Transmisión Labels',
      fields: [
        {
          name: 'automatica',
          type: 'text',
          required: true,
          label: 'Automática',
        },
        {
          name: 'manual',
          type: 'text',
          required: true,
          label: 'Manual',
        },
      ],
    },
    {
      name: 'specLabelMarca',
      type: 'text',
      required: true,
      label: 'Spec Label Marca',
    },
    {
      name: 'specLabelAnio',
      type: 'text',
      required: true,
      label: 'Spec Label Año',
    },
    {
      name: 'specLabelKilometraje',
      type: 'text',
      required: true,
      label: 'Spec Label Kilometraje',
    },
    {
      name: 'specLabelTransmision',
      type: 'text',
      required: true,
      label: 'Spec Label Transmisión',
    },
    {
      name: 'detalleCtaWhatsapp',
      type: 'text',
      required: true,
      label: 'Detalle CTA WhatsApp',
    },
    {
      name: 'detalleCtaVendido',
      type: 'text',
      required: true,
      label: 'Detalle CTA Vendido',
    },
    {
      name: 'ordenOpciones',
      type: 'array',
      required: true,
      label: 'Opciones de Orden',
      fields: [
        {
          name: 'value',
          type: 'text',
          required: true,
          label: 'Valor',
          admin: {
            readOnly: true,
            description: 'Mapea a filterVehiculos — no editar',
          },
        },
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Etiqueta',
        },
      ],
    },
  ],
}
