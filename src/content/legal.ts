export type LegalSection = {
  titulo: string;
  actualizado: string;
  cuerpo: string[];
};

export type Legal = {
  privacidad: LegalSection;
  terminos: LegalSection;
};

export const legalActualizadoLabel = "Última actualización";

export const legal: Legal = {
  privacidad: {
    titulo: "Política de Privacidad", // TXT-150
    actualizado: "2026-06-01",
    cuerpo: [
      "En Vértice Automotores respetamos tu privacidad. Esta política explica qué datos recopilamos, cómo los usamos y cuáles son tus derechos. Solo recopilamos los datos que nos proporcionas voluntariamente a través de nuestros formularios de contacto y tasación: nombre, teléfono, email y los detalles del vehículo de tu interés. Usamos esta información únicamente para responder tu consulta y brindarte atención comercial. No vendemos ni compartimos tus datos con terceros ajenos a la operación. Puedes solicitar la eliminación de tus datos escribiéndonos por nuestros canales de contacto. Al usar este sitio y enviar tus datos, aceptas esta política.", // TXT-151
    ],
  },
  terminos: {
    titulo: "Términos y Condiciones", // TXT-152
    actualizado: "2026-06-01",
    cuerpo: [
      "El uso de este sitio implica la aceptación de estos términos. La información de los vehículos publicados (precio, kilometraje, año y disponibilidad) es referencial y puede cambiar sin previo aviso; se confirma al momento de la consulta. Las imágenes son ilustrativas. Vértice Automotores no garantiza la disponibilidad permanente de una unidad, ya que el stock se actualiza de forma continua. Las consultas realizadas por WhatsApp o formulario no constituyen una reserva ni obligación de compra hasta ser confirmadas por un asesor. Todos los contenidos, marcas y diseño del sitio son propiedad de Vértice Automotores. Nos reservamos el derecho de modificar estos términos en cualquier momento.", // TXT-153
    ],
  },
};
