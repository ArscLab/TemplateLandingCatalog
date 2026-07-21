export type Site = {
  nombre: string;
  claim: string;
  whatsappNumero: string;
  whatsappMensajeBase: string;
  email: string;
  telefono: string;
  direccion: string;
  horarios: string;
  redes: Array<{ nombre: string; url: string }>;
};

export const site: Site = {
  nombre: "Vértice Automotores", // TXT-120
  claim: "La agencia de autos usados en la que puedes confiar.", // TXT-101
  whatsappNumero: "5215555555555",
  whatsappMensajeBase: "Hola, me interesa el {modelo} (ID {id}) que vi en su catálogo. ¿Sigue disponible?", // TXT-097
  email: "hola@verticeautomotores.com",
  telefono: "+52 55 5555 5555",
  direccion: "Av. Reforma 1234, Ciudad de México", // TXT-102
  horarios: "Lun a Vie 9–19 · Sáb 9–14", // TXT-103
  redes: [],
};

/* SEO — metas por ruta (paso 018). `site.nombre` ya cubre TXT-120; acá el resto
   de los textos de metadata/OG del §10 del LDD. Los patrones dinámicos
   (detalle) son funciones para intercalar los datos del vehículo. */
export const ogClaim = "Autos usados verificados"; // TXT-121

export const metaHomeTitulo = "Vértice Automotores — Autos usados verificados"; // TXT-110
export const metaHomeDescripcion =
  "Catálogo de autos usados seleccionados y verificados. Filtra por marca, año y precio, y consulta por WhatsApp al instante."; // TXT-111

export const metaCatalogoTitulo = "Catálogo de autos usados — Vértice Automotores"; // TXT-112
export const metaCatalogoDescripcion =
  "Explora todos nuestros autos usados verificados. Filtra por marca, precio, año, transmisión y estado."; // TXT-113

export const metaDetalleTitulo = (modelo: string, anio: number): string =>
  `${modelo} ${anio} — Vértice Automotores`; // TXT-114 (patrón)
export const metaDetalleDescripcion = (
  modelo: string,
  anio: number,
  km: string,
  transmision: string,
): string =>
  `${modelo} ${anio}, ${km} km, ${transmision}. Verificado por Vértice Automotores. Consulta por WhatsApp.`; // TXT-115 (patrón)

export const metaGraciasTitulo = "Gracias — Vértice Automotores"; // TXT-116
export const metaGraciasDescripcion = "Confirmación de consulta."; // TXT-117

export const metaPrivacidadTitulo = "Política de privacidad — Vértice Automotores"; // TXT-118
export const metaTerminosTitulo = "Términos y condiciones — Vértice Automotores"; // TXT-119
