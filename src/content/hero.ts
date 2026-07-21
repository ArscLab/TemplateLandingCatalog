export type Hero = {
  badge: string;
  headline: string;
  subheadline: string;
  ctaPrimario: string;
  ctaSecundario: string;
  vehiculoDestacadoSlug: string;
};

export const hero: Hero = {
  badge: "Stock actualizado a diario", // TXT-001
  headline: "Encuentra tu próximo auto con total confianza", // TXT-002
  subheadline: "Autos usados seleccionados y verificados. Filtra, compara y consulta por WhatsApp en un toque.", // TXT-003
  ctaPrimario: "Ver catálogo", // TXT-004
  ctaSecundario: "Cómo funciona", // TXT-005
  vehiculoDestacadoSlug: "toyota-corolla-2021",
};

/* Labels del placeholder de QuickSearch (CMP-14, versión funcional en el
   prompt 12). Documentados acá porque CNT-03 no los modela como campo propio. */
export type QuickSearchLabels = {
  marca: string;
  anio: string;
  precio: string;
  boton: string;
};

export const quickSearchLabels: QuickSearchLabels = {
  marca: "Marca", // TXT-008
  anio: "Año", // TXT-009
  precio: "Precio", // TXT-009b
  boton: "Buscar", // TXT-006
};
