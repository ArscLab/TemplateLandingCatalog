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

/* Labels de QuickSearch (CMP-14, funcional desde el prompt 12). Documentados
   acá porque CNT-03 no los modela como campo propio. `*Placeholder` es la
   opción neutra ("sin filtro") de cada select. */
export type QuickSearchLabels = {
  marca: string;
  anio: string;
  precio: string;
  boton: string;
  marcaPlaceholder: string;
  anioPlaceholder: string;
  precioPlaceholder: string;
};

export const quickSearchLabels: QuickSearchLabels = {
  marca: "Marca", // TXT-008
  anio: "Año", // TXT-009
  precio: "Precio", // TXT-009b
  boton: "Buscar", // TXT-006
  marcaPlaceholder: "Todas las marcas", // TXT-009c
  anioPlaceholder: "Cualquier año", // TXT-009d
  precioPlaceholder: "Cualquier precio", // TXT-009e
};

/* Rangos de búsqueda del QuickSearch. Cada opción lleva su etiqueta visible y
   los límites que mapean a los parámetros del catálogo (anioMin/anioMax,
   precioMin/precioMax). Modelan una futura colección de "presets de búsqueda"
   editable en Payload (contrato CMS-Ready): el shape { value, label, min, max }
   se mantiene en Fase 2. Límites sin solaparse: un auto cae en un solo tramo. */
export type AnioRango = {
  value: string;
  label: string;
  anioMin?: number;
  anioMax?: number;
};

export type PrecioRango = {
  value: string;
  label: string;
  precioMin?: number;
  precioMax?: number;
};

export const quickSearchAnioRangos: AnioRango[] = [
  { value: "2022-nuevo", label: "2022 o más nuevo", anioMin: 2022 }, // TXT-009f
  { value: "2020-2021", label: "2020 – 2021", anioMin: 2020, anioMax: 2021 }, // TXT-009g
  { value: "2018-2019", label: "2018 – 2019", anioMin: 2018, anioMax: 2019 }, // TXT-009h
  { value: "2017-antiguo", label: "2017 o más antiguo", anioMax: 2017 }, // TXT-009i
];

export const quickSearchPrecioRangos: PrecioRango[] = [
  { value: "bajo", label: "Hasta $250,000", precioMax: 250000 }, // TXT-009j
  { value: "medio", label: "$250,000 – $350,000", precioMin: 250001, precioMax: 350000 }, // TXT-009k
  { value: "alto", label: "Más de $350,000", precioMin: 350001 }, // TXT-009l
];
