export type Galeria = {
  seed: string;
  carroceria: "sedan" | "suv" | "hatchback" | "pickup" | "coupe";
  color: string;
  alt: string;
};

export type Vehiculo = {
  id: string;
  slug: string;
  marca: string;
  modelo: string;
  anio: number;
  precio: number;
  kilometraje: number;
  transmision: "manual" | "automatica";
  estado: "disponible" | "reservado" | "vendido";
  combustible: "nafta" | "diesel" | "hibrido" | "electrico";
  descripcion: string;
  galeria: Galeria[];
  destacado: boolean;
  fechaPublicado: string;
};

/* SEC-03 — encabezado, link y vacío del catálogo destacado (home). */
export const catalogoDestacadoTitulo = "Autos destacados"; // TXT-020
export const catalogoDestacadoLink = "Ver todo el catálogo"; // TXT-021
export const catalogoDestacadoVacio =
  "Pronto sumaremos más unidades. Escríbenos y te avisamos."; // TXT-022

/* Chips de filtro rápido del catálogo destacado (estáticos hasta el prompt 13). */
export const catalogoChipTodos = "Todos";
export const catalogoChipDisponibles = "Disponibles";

/* Etiquetas visibles de los enums de Vehiculo — el badge de estado NUNCA se
   comunica solo por color (CMP-02), y la transmisión se muestra acentuada. */
export const estadoLabels: Record<Vehiculo["estado"], string> = {
  disponible: "Disponible", // TXT-099c
  reservado: "Reservado", // TXT-099d
  vendido: "Vendido", // TXT-099e
};

export const transmisionLabels: Record<Vehiculo["transmision"], string> = {
  automatica: "Automática", // TXT-099g
  manual: "Manual", // TXT-099h
};

/* SEC-09 — catálogo completo (/vehiculos). */
export const catalogoTitulo = "Catálogo de vehículos"; // TXT-090
export const catalogoContador = (n: number) => `${n} vehículos disponibles`; // TXT-091 (patrón {n})
export const catalogoOrdenLabel = "Ordenar por"; // TXT-092
export const catalogoFiltroVacio =
  "No encontramos autos con esos filtros. Prueba ampliar tu búsqueda."; // TXT-093
export const catalogoLimpiarFiltros = "Limpiar filtros"; // TXT-093b

/* Labels de los grupos del FilterSidebar (placeholder de links en el prompt 10;
   CMP-15 funcional con fieldset/checkboxes reales en el prompt 16). */
export const catalogoFiltroLabels = {
  marca: "Marca",
  estado: "Estado",
  transmision: "Transmisión",
};

/* Opciones de orden (documentadas: el LDD sólo nombra el label TXT-092, no cada
   opción). Los `value` coinciden con los que entiende filterVehiculos(). */
export const catalogoOrdenOpciones: { value: string; label: string }[] = [
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "precio-desc", label: "Precio: mayor a menor" },
  { value: "anio-desc", label: "Año: más nuevo" },
  { value: "anio-asc", label: "Año: más antiguo" },
  { value: "km-asc", label: "Menor kilometraje" },
];

/* SEC-11 — ficha del vehículo (/vehiculos/[slug]). */
export const specLabelMarca = "Marca";
export const specLabelAnio = "Año";
export const specLabelKilometraje = "Kilometraje"; // TXT-095
export const specLabelTransmision = "Transmisión"; // TXT-099f
export const detalleCtaWhatsapp = "Consultar por este vehículo"; // TXT-098
export const detalleCtaVendido = "Consultar disponibilidad similar"; // TXT-099

/* SEC-12 — relacionados (/vehiculos/[slug]). */
export const relacionadosTitulo = "También te puede interesar"; // TXT-099b

export const vehiculos: Vehiculo[] = [
  {
    id: "v-001",
    slug: "toyota-corolla-2021",
    marca: "toyota",
    modelo: "Corolla XEI",
    anio: 2021,
    precio: 289000,
    kilometraje: 42000,
    transmision: "automatica",
    estado: "disponible",
    combustible: "nafta",
    descripcion: "Corolla XEI 2021 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "toyota-corolla-2021-1",
        carroceria: "sedan",
        color: "#1F6FEB",
        alt: "Foto de Corolla XEI 2021", // TXT-094
      },
      {
        seed: "toyota-corolla-2021-2",
        carroceria: "sedan",
        color: "#1F6FEB",
        alt: "Foto de Corolla XEI 2021", // TXT-094
      },
      {
        seed: "toyota-corolla-2021-3",
        carroceria: "sedan",
        color: "#1F6FEB",
        alt: "Foto de Corolla XEI 2021", // TXT-094
      },
    ],
    destacado: true,
    fechaPublicado: "2026-06-01",
  },
  {
    id: "v-002",
    slug: "volkswagen-golf-2020",
    marca: "volkswagen",
    modelo: "Golf Highline",
    anio: 2020,
    precio: 315000,
    kilometraje: 55000,
    transmision: "automatica",
    estado: "disponible",
    combustible: "nafta",
    descripcion: "Golf Highline 2020 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "volkswagen-golf-2020-1",
        carroceria: "hatchback",
        color: "#C0C5CC",
        alt: "Foto de Golf Highline 2020", // TXT-094
      },
      {
        seed: "volkswagen-golf-2020-2",
        carroceria: "hatchback",
        color: "#C0C5CC",
        alt: "Foto de Golf Highline 2020", // TXT-094
      },
      {
        seed: "volkswagen-golf-2020-3",
        carroceria: "hatchback",
        color: "#C0C5CC",
        alt: "Foto de Golf Highline 2020", // TXT-094
      },
    ],
    destacado: true,
    fechaPublicado: "2026-05-15",
  },
  {
    id: "v-003",
    slug: "chevrolet-onix-2022",
    marca: "chevrolet",
    modelo: "Onix Premier",
    anio: 2022,
    precio: 245000,
    kilometraje: 28000,
    transmision: "manual",
    estado: "disponible",
    combustible: "nafta",
    descripcion: "Onix Premier 2022 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "chevrolet-onix-2022-1",
        carroceria: "hatchback",
        color: "#B02B2B",
        alt: "Foto de Onix Premier 2022", // TXT-094
      },
      {
        seed: "chevrolet-onix-2022-2",
        carroceria: "hatchback",
        color: "#B02B2B",
        alt: "Foto de Onix Premier 2022", // TXT-094
      },
      {
        seed: "chevrolet-onix-2022-3",
        carroceria: "hatchback",
        color: "#B02B2B",
        alt: "Foto de Onix Premier 2022", // TXT-094
      },
    ],
    destacado: true,
    fechaPublicado: "2026-06-10",
  },
  {
    id: "v-004",
    slug: "ford-ranger-2019",
    marca: "ford",
    modelo: "Ranger XLT",
    anio: 2019,
    precio: 520000,
    kilometraje: 78000,
    transmision: "automatica",
    estado: "reservado",
    combustible: "diesel",
    descripcion: "Ranger XLT 2019 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "ford-ranger-2019-1",
        carroceria: "pickup",
        color: "#0B0D10",
        alt: "Foto de Ranger XLT 2019", // TXT-094
      },
      {
        seed: "ford-ranger-2019-2",
        carroceria: "pickup",
        color: "#0B0D10",
        alt: "Foto de Ranger XLT 2019", // TXT-094
      },
      {
        seed: "ford-ranger-2019-3",
        carroceria: "pickup",
        color: "#0B0D10",
        alt: "Foto de Ranger XLT 2019", // TXT-094
      },
    ],
    destacado: true,
    fechaPublicado: "2026-04-20",
  },
  {
    id: "v-005",
    slug: "honda-civic-2021",
    marca: "honda",
    modelo: "Civic EXL",
    anio: 2021,
    precio: 335000,
    kilometraje: 39000,
    transmision: "automatica",
    estado: "disponible",
    combustible: "nafta",
    descripcion: "Civic EXL 2021 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "honda-civic-2021-1",
        carroceria: "sedan",
        color: "#E8EAED",
        alt: "Foto de Civic EXL 2021", // TXT-094
      },
      {
        seed: "honda-civic-2021-2",
        carroceria: "sedan",
        color: "#E8EAED",
        alt: "Foto de Civic EXL 2021", // TXT-094
      },
      {
        seed: "honda-civic-2021-3",
        carroceria: "sedan",
        color: "#E8EAED",
        alt: "Foto de Civic EXL 2021", // TXT-094
      },
    ],
    destacado: true,
    fechaPublicado: "2026-05-28",
  },
  {
    id: "v-006",
    slug: "nissan-kicks-2022",
    marca: "nissan",
    modelo: "Kicks Advance",
    anio: 2022,
    precio: 298000,
    kilometraje: 31000,
    transmision: "automatica",
    estado: "disponible",
    combustible: "nafta",
    descripcion: "Kicks Advance 2022 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "nissan-kicks-2022-1",
        carroceria: "suv",
        color: "#2E7D32",
        alt: "Foto de Kicks Advance 2022", // TXT-094
      },
      {
        seed: "nissan-kicks-2022-2",
        carroceria: "suv",
        color: "#2E7D32",
        alt: "Foto de Kicks Advance 2022", // TXT-094
      },
      {
        seed: "nissan-kicks-2022-3",
        carroceria: "suv",
        color: "#2E7D32",
        alt: "Foto de Kicks Advance 2022", // TXT-094
      },
    ],
    destacado: true,
    fechaPublicado: "2026-06-05",
  },
  {
    id: "v-007",
    slug: "renault-duster-2020",
    marca: "renault",
    modelo: "Duster Intens",
    anio: 2020,
    precio: 265000,
    kilometraje: 61000,
    transmision: "manual",
    estado: "disponible",
    combustible: "nafta",
    descripcion: "Duster Intens 2020 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "renault-duster-2020-1",
        carroceria: "suv",
        color: "#1F6FEB",
        alt: "Foto de Duster Intens 2020", // TXT-094
      },
      {
        seed: "renault-duster-2020-2",
        carroceria: "suv",
        color: "#1F6FEB",
        alt: "Foto de Duster Intens 2020", // TXT-094
      },
      {
        seed: "renault-duster-2020-3",
        carroceria: "suv",
        color: "#1F6FEB",
        alt: "Foto de Duster Intens 2020", // TXT-094
      },
    ],
    destacado: true,
    fechaPublicado: "2026-05-08",
  },
  {
    id: "v-008",
    slug: "hyundai-tucson-2021",
    marca: "hyundai",
    modelo: "Tucson Limited",
    anio: 2021,
    precio: 410000,
    kilometraje: 47000,
    transmision: "automatica",
    estado: "vendido",
    combustible: "diesel",
    descripcion: "Tucson Limited 2021 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "hyundai-tucson-2021-1",
        carroceria: "suv",
        color: "#C0C5CC",
        alt: "Foto de Tucson Limited 2021", // TXT-094
      },
      {
        seed: "hyundai-tucson-2021-2",
        carroceria: "suv",
        color: "#C0C5CC",
        alt: "Foto de Tucson Limited 2021", // TXT-094
      },
      {
        seed: "hyundai-tucson-2021-3",
        carroceria: "suv",
        color: "#C0C5CC",
        alt: "Foto de Tucson Limited 2021", // TXT-094
      },
    ],
    destacado: false,
    fechaPublicado: "2026-04-01",
  },
  {
    id: "v-009",
    slug: "toyota-hilux-2018",
    marca: "toyota",
    modelo: "Hilux SRV",
    anio: 2018,
    precio: 545000,
    kilometraje: 92000,
    transmision: "manual",
    estado: "disponible",
    combustible: "diesel",
    descripcion: "Hilux SRV 2018 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "toyota-hilux-2018-1",
        carroceria: "pickup",
        color: "#B02B2B",
        alt: "Foto de Hilux SRV 2018", // TXT-094
      },
      {
        seed: "toyota-hilux-2018-2",
        carroceria: "pickup",
        color: "#B02B2B",
        alt: "Foto de Hilux SRV 2018", // TXT-094
      },
      {
        seed: "toyota-hilux-2018-3",
        carroceria: "pickup",
        color: "#B02B2B",
        alt: "Foto de Hilux SRV 2018", // TXT-094
      },
    ],
    destacado: false,
    fechaPublicado: "2026-04-15",
  },
  {
    id: "v-010",
    slug: "volkswagen-vento-2019",
    marca: "volkswagen",
    modelo: "Vento Comfortline",
    anio: 2019,
    precio: 275000,
    kilometraje: 68000,
    transmision: "automatica",
    estado: "vendido",
    combustible: "nafta",
    descripcion: "Vento Comfortline 2019 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "volkswagen-vento-2019-1",
        carroceria: "sedan",
        color: "#2E7D32",
        alt: "Foto de Vento Comfortline 2019", // TXT-094
      },
      {
        seed: "volkswagen-vento-2019-2",
        carroceria: "sedan",
        color: "#2E7D32",
        alt: "Foto de Vento Comfortline 2019", // TXT-094
      },
      {
        seed: "volkswagen-vento-2019-3",
        carroceria: "sedan",
        color: "#2E7D32",
        alt: "Foto de Vento Comfortline 2019", // TXT-094
      },
    ],
    destacado: false,
    fechaPublicado: "2026-04-08",
  },
  {
    id: "v-011",
    slug: "ford-focus-2018",
    marca: "ford",
    modelo: "Focus SE",
    anio: 2018,
    precio: 230000,
    kilometraje: 85000,
    transmision: "manual",
    estado: "reservado",
    combustible: "nafta",
    descripcion: "Focus SE 2018 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "ford-focus-2018-1",
        carroceria: "hatchback",
        color: "#1F6FEB",
        alt: "Foto de Focus SE 2018", // TXT-094
      },
      {
        seed: "ford-focus-2018-2",
        carroceria: "hatchback",
        color: "#1F6FEB",
        alt: "Foto de Focus SE 2018", // TXT-094
      },
      {
        seed: "ford-focus-2018-3",
        carroceria: "hatchback",
        color: "#1F6FEB",
        alt: "Foto de Focus SE 2018", // TXT-094
      },
    ],
    destacado: false,
    fechaPublicado: "2026-05-20",
  },
  {
    id: "v-012",
    slug: "chevrolet-cruze-2020",
    marca: "chevrolet",
    modelo: "Cruze LT",
    anio: 2020,
    precio: 295000,
    kilometraje: 54000,
    transmision: "automatica",
    estado: "disponible",
    combustible: "nafta",
    descripcion: "Cruze LT 2020 en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.", // TXT-096
    galeria: [
      {
        seed: "chevrolet-cruze-2020-1",
        carroceria: "sedan",
        color: "#0B0D10",
        alt: "Foto de Cruze LT 2020", // TXT-094
      },
      {
        seed: "chevrolet-cruze-2020-2",
        carroceria: "sedan",
        color: "#0B0D10",
        alt: "Foto de Cruze LT 2020", // TXT-094
      },
      {
        seed: "chevrolet-cruze-2020-3",
        carroceria: "sedan",
        color: "#0B0D10",
        alt: "Foto de Cruze LT 2020", // TXT-094
      },
    ],
    destacado: false,
    fechaPublicado: "2026-06-15",
  },
];
