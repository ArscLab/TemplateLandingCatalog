# code-digest.md — Radiografía del código FINAL de la Fase 1

> Generado automáticamente por el orquestador (Python, sin tokens) en el momento
> de la aprobación humana. Refleja el producto TAL CUAL quedó tras la revisión
> — incluidas las modificaciones manuales. Es la fuente de verdad de la Fase 2:
> las colecciones de Payload replican los tipos de `src/content/` y los seeds
> provienen de sus valores actuales.


## src/content/announcement.ts

```ts
export type Announcement = {
  activo: boolean;
  texto: string;
};

export const announcement: Announcement = {
  activo: true,
  texto: "Stock actualizado a diario", // TXT-001
};

```

## src/content/errors.ts

```ts
/* Chrome de error del sitio: 404 (not-found.tsx) y error boundary (error.tsx). */
export const notFoundTitulo = "Página no encontrada"; // TXT-105
export const notFoundTexto =
  "La página que buscas no existe o el auto ya no está publicado."; // TXT-106

export const errorBoundaryTexto =
  "Algo salió mal. Recarga la página o vuelve al inicio."; // TXT-100

export const volverAlInicio = "Volver al inicio"; // TXT-100b

```

## src/content/faq.ts

```ts
export type FAQ = {
  id: string;
  pregunta: string;
  respuesta: string;
};

export const faqTitulo = "Preguntas frecuentes";

export const faq: FAQ[] = [
  {
    id: "q-01",
    pregunta: "¿Los precios son negociables?", // TXT-060
    respuesta: "Sí, cada consulta se atiende de forma personal por WhatsApp. Escríbenos por el auto que te interesa.", // TXT-061
  },
  {
    id: "q-02",
    pregunta: "¿Aceptan mi auto como parte de pago?", // TXT-062
    respuesta: "Sí, tomamos tu auto a cuenta. Usa \"Vende tu auto\" y te enviamos una estimación.", // TXT-063
  },
  {
    id: "q-03",
    pregunta: "¿Ofrecen financiación?", // TXT-064
    respuesta: "Trabajamos con distintas opciones de financiación. Consúltanos por el vehículo y te asesoramos.", // TXT-065
  },
  {
    id: "q-04",
    pregunta: "¿El kilometraje es real?", // TXT-066
    respuesta: "Sí. Verificamos cada unidad y publicamos el kilometraje real, sin excepciones.", // TXT-067
  },
  {
    id: "q-05",
    pregunta: "¿Puedo ver el auto antes de comprar?", // TXT-068
    respuesta: "Claro. Agenda una visita por WhatsApp o el formulario y te esperamos en el lote.", // TXT-069
  },
];

```

## src/content/features.ts

```ts
export type Feature = {
  id: string;
  icono: string;
  titulo: string;
  texto: string;
};

export const featuresTitulo = "Por qué elegir Vértice"; // TXT-040

export const features: Feature[] = [
  {
    id: "f-01",
    icono: "RefreshCw",
    titulo: "Stock siempre real", // TXT-041
    texto: "Cada auto muestra si está disponible, reservado o vendido. Sin pérdidas de tiempo.", // TXT-042
  },
  {
    id: "f-02",
    icono: "Eye",
    titulo: "Datos transparentes", // TXT-043
    texto: "Kilometraje, año y transmisión reales en cada ficha. Lo que ves es lo que hay.", // TXT-044
  },
  {
    id: "f-03",
    icono: "MessageCircle",
    titulo: "Atención directa", // TXT-045
    texto: "Hablas con un asesor por WhatsApp, no con un call center.", // TXT-046
  },
  {
    id: "f-04",
    icono: "ShieldCheck",
    titulo: "Unidades verificadas", // TXT-047
    texto: "Revisamos mecánica y documentación antes de publicar cada auto.", // TXT-048
  },
];

```

## src/content/hero.ts

```ts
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

```

## src/content/index.ts

```ts
export * from "./site";
export * from "./nav";
export * from "./hero";
export * from "./marcas";
export * from "./stats";
export * from "./steps";
export * from "./features";
export * from "./testimonials";
export * from "./faq";
export * from "./announcement";
export * from "./legal";
export * from "./vehiculos";
export * from "./leads";
export * from "./errors";

```

## src/content/leads.ts

```ts
/* Tipos + copy de leads (CMS-Ready). Los esquemas de validación zod NO viven
   aquí: se movieron a la Server Action (`lib/actions/leads.ts`, server-only)
   porque los formularios cliente (ContactForm/TasacionForm) importan de este
   módulo y arrastraban zod (~70KB gz) al bundle inicial. `Lead` es un tipo puro
   (se borra en compilación) y modela la futura colección 1:1, así que se queda. */

export type Lead = {
  form_type: "contacto" | "tasacion";
  nombre: string;
  telefono: string;
  email?: string;
  mensaje?: string;
  vehiculoInteres?: string;
  marcaAuto?: string;
  modeloAuto?: string;
  anioAuto?: number;
  kmAuto?: number;
  privacidad: boolean;
  createdAt: string;
  userAgent?: string;
};

/* SEC-08 — CTA de contacto (home). El envío real (Server Action) llega en el
   prompt 15; acá sólo el copy del bloque y las labels del placeholder visual. */
export const contactoCtaTitulo = "¿Tienes una consulta?"; // TXT-070
export const contactoCtaSubtitulo =
  "Déjanos tus datos y te contactamos, o escríbenos directo por WhatsApp."; // TXT-071
export const contactoCtaAlternativa = "o escríbenos por WhatsApp"; // TXT-072

export const frmLabelNombre = "Nombre"; // TXT-073
export const frmLabelTelefono = "Teléfono"; // TXT-075
export const frmLabelEmail = "Email (opcional)"; // TXT-077
export const frmLabelMensaje = "Mensaje"; // TXT-079
export const frmLabelPrivacidad = "Acepto la política de privacidad."; // TXT-085
export const frmBotonContacto = "Enviar consulta"; // TXT-089

/* FRM-01 — placeholders, mensajes de validación y estados (prompt 15). Todo el
   copy visible del formulario vive acá (contrato CMS-Ready). */
export const frmPhNombre = "Tu nombre"; // TXT-074
export const frmPhTelefono = "Tu número"; // TXT-076
export const frmPhEmail = "tucorreo@email.com"; // TXT-078
export const frmErrNombre = "Ingresa tu nombre (mínimo 2 caracteres)."; // TXT-080
export const frmErrTelefono = "Ingresa un teléfono válido."; // TXT-081
export const frmErrEmail = "Ingresa un email válido."; // TXT-082
export const frmErrRequerido = "Este campo es obligatorio."; // TXT-083
export const frmErrPrivacidad = "Debes aceptar la política de privacidad."; // TXT-083b
export const frmErrAnio = "Ingresa un año entre 1990 y 2026."; // TXT-083c
export const frmErrKm = "Ingresa un kilometraje válido."; // TXT-083d
export const frmErrorBanner = "No pudimos enviar tu consulta. Inténtalo de nuevo."; // TXT-084
export const frmBotonEnviando = "Enviando…"; // TXT-086

/* FRM-02 — tasación ("Vende tu auto"). El formulario vive en un modal (CMP-04)
   disparado desde SEC-08; ver CLAUDE.md §5 para la decisión de ubicación. */
export const tasacionTitulo = "Vende tu auto"; // TXT-133 — título del modal FRM-02
export const tasacionSubtitulo =
  "Contanos los datos de tu auto y un asesor te contactará con una estimación."; // copy del modal (CMS-Ready)
export const frmTriggerTasacion = "Vende tu auto"; // TXT-133 — botón que abre el modal
export const frmLabelMarcaAuto = "Marca de tu auto"; // TXT-087
export const frmPhMarcaAuto = "Ej: Toyota"; // TXT-088
export const frmLabelModeloAuto = "Modelo"; // TXT-089a
export const frmPhModeloAuto = "Ej: Corolla"; // TXT-089b
export const frmLabelAnioAuto = "Año"; // TXT-089c
export const frmPhAnioAuto = "2019";
export const frmLabelKmAuto = "Kilometraje"; // TXT-089d
export const frmPhKmAuto = "50000";
export const frmBotonTasacion = "Quiero vender mi auto"; // TXT-089e

/* /gracias — confirmación de lead (mismo mensaje para form_type "contacto" y
   "tasacion": el guion no define una variante por tipo). */
export const graciasTitulo = "¡Gracias por tu consulta!"; // TXT-107
export const graciasTexto = "Recibimos tus datos. Un asesor te contactará muy pronto."; // TXT-108
export const graciasCta = "Seguir viendo autos"; // TXT-109

```

## src/content/legal.ts

```ts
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

```

## src/content/marcas.ts

```ts
export type Marca = {
  id: string;
  nombre: string;
  logoSeed: string;
};

export const marcas: Marca[] = [
  { id: "toyota", nombre: "Toyota", logoSeed: "toyota" },
  { id: "volkswagen", nombre: "Volkswagen", logoSeed: "volkswagen" },
  { id: "chevrolet", nombre: "Chevrolet", logoSeed: "chevrolet" },
  { id: "ford", nombre: "Ford", logoSeed: "ford" },
  { id: "honda", nombre: "Honda", logoSeed: "honda" },
  { id: "nissan", nombre: "Nissan", logoSeed: "nissan" },
  { id: "renault", nombre: "Renault", logoSeed: "renault" },
  { id: "hyundai", nombre: "Hyundai", logoSeed: "hyundai" },
];

```

## src/content/nav.ts

```ts
export type NavItem = {
  label: string;
  href: string;
};

export type Nav = {
  items: NavItem[];
  legales: NavItem[];
  ctaWhatsapp: string;
};

export const nav: Nav = {
  items: [
    { label: "Inicio", href: "/" }, // TXT-130
    { label: "Catálogo", href: "/vehiculos" }, // TXT-131
    { label: "Cómo funciona", href: "/#como-funciona" }, // TXT-132
    { label: "Vende tu auto", href: "/#tasacion" }, // TXT-133
    { label: "Contacto", href: "/#contacto" }, // TXT-134
  ],
  legales: [
    { label: "Política de privacidad", href: "/privacidad" }, // TXT-135
    { label: "Términos y condiciones", href: "/terminos" }, // TXT-136
  ],
  ctaWhatsapp: "Consultar", // TXT-007
};

```

## src/content/site.ts

```ts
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

```

## src/content/stats.ts

```ts
export type Stat = {
  valor: number;
  sufijo: string;
  etiqueta: string;
};

export type Stats = {
  items: Stat[];
};

export const stats: Stats = {
  items: [
    { valor: 300, sufijo: "+", etiqueta: "autos vendidos" }, // TXT-010
    { valor: 12, sufijo: "", etiqueta: "años en el mercado" }, // TXT-011
    { valor: 100, sufijo: "%", etiqueta: "unidades verificadas" }, // TXT-012
    { valor: 4.9, sufijo: "", etiqueta: "calificación de clientes" }, // TXT-013
  ],
};

```

## src/content/steps.ts

```ts
export type Step = {
  numero: number;
  icono: string;
  titulo: string;
  texto: string;
};

export type Steps = {
  titulo: string;
  items: Step[];
};

export const steps: Steps = {
  titulo: "Comprar tu auto es simple", // TXT-030
  items: [
    {
      numero: 1,
      icono: "Search",
      titulo: "Busca y filtra", // TXT-031
      texto: "Encuentra el auto ideal por marca, año, precio y kilometraje.", // TXT-032
    },
    {
      numero: 2,
      icono: "ClipboardCheck",
      titulo: "Revisa la ficha", // TXT-033
      texto: "Fotos grandes, datos completos y estado real de cada unidad.", // TXT-034
    },
    {
      numero: 3,
      icono: "MessageCircle",
      titulo: "Consulta por WhatsApp", // TXT-035
      texto: "Un toque y hablas con un asesor sobre ese auto exacto.", // TXT-036
    },
  ],
};

```

## src/content/testimonials.ts

```ts
export type Testimonial = {
  id: string;
  nombre: string;
  ubicacion: string;
  texto: string;
  avatarSeed: string;
  rating: number;
};

export const testimonialsTitulo = "Lo que dicen nuestros clientes"; // SEC-06 título

export const testimonials: Testimonial[] = [
  {
    id: "t-01",
    nombre: "Diego M.", // TXT-050
    ubicacion: "CDMX",
    avatarSeed: "diego-m",
    rating: 5,
    texto: "Consulté un Corolla por WhatsApp y en minutos ya tenía cita. Todo tal cual las fotos.", // TXT-051
  },
  {
    id: "t-02",
    nombre: "Sofía R.", // TXT-052
    ubicacion: "Guadalajara",
    avatarSeed: "sofia-r",
    rating: 5,
    texto: "Me encantó ver el estado real de cada auto. Fui al lote sabiendo exactamente qué ver.", // TXT-053
  },
  {
    id: "t-03",
    nombre: "Carlos T.", // TXT-054
    ubicacion: "Monterrey",
    avatarSeed: "carlos-t",
    rating: 5,
    texto: "Transparentes con el kilometraje y muy rápidos para responder. Compré con confianza.", // TXT-055
  },
];

```

## src/content/vehiculos.ts

```ts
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

```

## tailwind.config.ts

```ts
import type { Config } from "tailwindcss";

/* Los VALORES viven en tokens.css como hex bajo [data-theme]; acá sólo se
   referencian con var(--token) (los valores son hex, NO canales HSL — por eso
   NO se envuelven en hsl()). */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: "var(--card)",
        "card-foreground": "var(--card-foreground)",
        popover: "var(--popover)",
        "popover-foreground": "var(--popover-foreground)",
        muted: "var(--muted)",
        "muted-foreground": "var(--muted-foreground)",
        primary: "var(--primary)",
        "primary-foreground": "var(--primary-foreground)",
        secondary: "var(--secondary)",
        "secondary-foreground": "var(--secondary-foreground)",
        accent: "var(--accent)",
        "accent-foreground": "var(--accent-foreground)",
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        destructive: "var(--destructive)",
        "destructive-foreground": "var(--destructive-foreground)",
        success: "var(--success)",
        warning: "var(--warning)",
        "neutral-status": "var(--neutral-status)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius)",
        lg: "var(--radius-lg)",
        full: "var(--radius-full)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        DEFAULT: "var(--shadow-md)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        display: ["3.5rem", { lineHeight: "1.05", fontWeight: "700" }],
        "h1-fluid": ["clamp(2rem, 5vw, 3.5rem)", { lineHeight: "1.1", fontWeight: "700" }],
        h1: ["2.5rem", { lineHeight: "1.1", fontWeight: "700" }],
        h2: ["2rem", { lineHeight: "1.15", fontWeight: "600" }],
        h3: ["1.5rem", { lineHeight: "1.2", fontWeight: "600" }],
        lg: ["1.25rem", { lineHeight: "1.4", fontWeight: "500" }],
        base: ["1rem", { lineHeight: "1.6", fontWeight: "400" }],
        sm: ["0.875rem", { lineHeight: "1.5", fontWeight: "400" }],
        xs: ["0.75rem", { lineHeight: "1.4", fontWeight: "500" }],
      },
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1440px",
      },
      zIndex: {
        base: "var(--z-base)",
        sticky: "var(--z-sticky)",
        flotante: "var(--z-flotante)",
        overlay: "var(--z-overlay)",
        modal: "var(--z-modal)",
        toast: "var(--z-toast)",
      },
      transitionDuration: {
        fast: "var(--dur-fast)",
        base: "var(--dur-base)",
        slow: "var(--dur-slow)",
      },
      transitionTimingFunction: {
        standard: "var(--ease-standard)",
      },
    },
  },
  plugins: [],
};

export default config;

```

## Tipos — src/lib/actions/leads.ts

```ts
export type FieldErrors = Record<string, string>;

export type FormState = { ok: boolean; errors?: FieldErrors; formError?: string }
```

## Tipos — src/lib/analytics.ts

```ts
export type EventPayload = Record<string, unknown>;
```

## Tipos — src/lib/vehiculos.ts

```ts
export interface FilterParams {
  marca?: string[];
  estado?: string[];
  transmision?: string[];
  precioMin?: number;
  precioMax?: number;
  anioMin?: number;
  anioMax?: number;
  orden?: string;
}
```

## Tipos — src/lib/whatsapp.ts

```ts
export type WhatsappArgs = {
  numero: string;
  mensajeBase: string;
  modelo?: string;
  id?: string;
}
```

## Bloque — ContactCta.tsx

```ts
// imports de contenido:
} from "@/content/leads";
import { site } from "@/content/site";
```

## Bloque — ContactForm.tsx

```ts
// imports de contenido:
} from "@/content/leads";
```

## Bloque — Differentiators.tsx

```ts
// imports de contenido:
import { features, featuresTitulo } from "@/content/features";
```

## Bloque — Faq.tsx

```ts
// imports de contenido:
import { faq, faqTitulo } from "@/content/faq";
```

## Bloque — FeaturedCatalog.tsx

```ts
// imports de contenido:
} from "@/content/vehiculos";
import { marcas } from "@/content/marcas";
```

## Bloque — Hero.tsx

```ts
// imports de contenido:
import { hero } from "@/content/hero";
import { announcement } from "@/content/announcement";
```

## Bloque — HowItWorks.tsx

```ts
// imports de contenido:
import { steps } from "@/content/steps";
```

## Bloque — Related.tsx

```ts
// imports de contenido:
import { relacionadosTitulo, type Vehiculo } from "@/content/vehiculos";
```

## Bloque — TasacionForm.tsx

```ts
// imports de contenido:
} from "@/content/leads";
```

## Bloque — Testimonials.tsx

```ts
// imports de contenido:
import { testimonials, testimonialsTitulo } from "@/content/testimonials";
```

## Bloque — TrustBar.tsx

```ts
// imports de contenido:
import { stats } from "@/content/stats";
```

## Server Actions existentes

- `src/lib/actions/leads.ts` → submitContacto, submitTasacion

## Formularios detectados

- `src/components/blocks/ContactForm.tsx` → campos: nombre, telefono, email, mensaje, privacidad, website
- `src/components/blocks/TasacionForm.tsx` → campos: nombre, telefono, marcaAuto, modeloAuto, anioAuto, kmAuto, privacidad, website
- `src/components/ui/QuickSearch.tsx` → campos: (sin name= detectados)

## Rutas (page.tsx)

- `(frontend)/_dev/assets/page.tsx`
- `(frontend)/_dev/ui/page.tsx`
- `(frontend)/gracias/page.tsx`
- `(frontend)/page.tsx`
- `(frontend)/privacidad/page.tsx`
- `(frontend)/terminos/page.tsx`
- `(frontend)/vehiculos/[slug]/page.tsx`
- `(frontend)/vehiculos/page.tsx`

## package.json — dependencias y scripts

```json
{
  "dependencies": {
    "@radix-ui/react-accordion": "1.2.17",
    "@radix-ui/react-dialog": "1.1.20",
    "@radix-ui/react-slot": "1.3.0",
    "clsx": "2.1.1",
    "framer-motion": "12.42.2",
    "isomorphic-dompurify": "3.19.0",
    "lucide-react": "1.25.0",
    "next": "16.2.10",
    "react": "19.2.7",
    "react-dom": "19.2.7",
    "tailwind-merge": "3.6.0",
    "zod": "4.4.3",
    "@axe-core/playwright": "4.12.1",
    "@lhci/cli": "0.15.1",
    "@playwright/test": "1.61.1",
    "@tailwindcss/postcss": "4.3.3",
    "@types/node": "26.1.1",
    "@types/react": "19.2.17",
    "@types/react-dom": "19.2.3",
    "autoprefixer": "10.5.4",
    "eslint": "10.7.0",
    "eslint-config-next": "16.2.10",
    "postcss": "8.5.20",
    "prettier": "3.9.5",
    "tailwindcss": "4.3.3",
    "tsx": "4.23.1",
    "typescript": "5.7.3"
  },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test:e2e": "playwright test",
    "test:e2e:smoke": "playwright test --grep @smoke",
    "test:a11y": "playwright test --grep @a11y",
    "test:lh": "lhci autorun",
    "check:content": "tsx scripts/check-content.ts",
    "check:tokens": "bash scripts/check-tokens.sh"
  }
}
```

## Árbol del proyecto (profundidad 4)

```
.env.example
.gitignore
.lighthouseci/assertion-results.json
.lighthouseci/lhr-1784923695705.html
.lighthouseci/lhr-1784923695705.json
.lighthouseci/lhr-1784923706443.html
.lighthouseci/lhr-1784923706443.json
.lighthouseci/lhr-1784923716832.html
.lighthouseci/lhr-1784923716832.json
.lighthouseci/lhr-1784923727220.html
.lighthouseci/lhr-1784923727220.json
.lighthouseci/lhr-1784923737532.html
.lighthouseci/lhr-1784923737532.json
.lighthouseci/lhr-1784923748021.html
.lighthouseci/lhr-1784923748021.json
.lighthouseci/lhr-1784923758435.html
.lighthouseci/lhr-1784923758435.json
.lighthouseci/lhr-1784923769522.html
.lighthouseci/lhr-1784923769522.json
.lighthouseci/lhr-1784923781075.html
.lighthouseci/lhr-1784923781075.json
.lighthouseci/localhost--2026_07_24_03_51_37.report.html
.lighthouseci/localhost--2026_07_24_03_51_37.report.json
.lighthouseci/localhost--2026_07_24_03_51_48.report.html
.lighthouseci/localhost--2026_07_24_03_51_48.report.json
.lighthouseci/localhost--2026_07_24_03_51_59.report.html
.lighthouseci/localhost--2026_07_24_03_51_59.report.json
.lighthouseci/localhost--2026_07_24_14_21_15.report.html
.lighthouseci/localhost--2026_07_24_14_21_15.report.json
.lighthouseci/localhost--2026_07_24_14_21_26.report.html
.lighthouseci/localhost--2026_07_24_14_21_26.report.json
.lighthouseci/localhost--2026_07_24_14_21_37.report.html
.lighthouseci/localhost--2026_07_24_14_21_37.report.json
.lighthouseci/localhost--2026_07_24_15_23_03.report.html
.lighthouseci/localhost--2026_07_24_15_23_03.report.json
.lighthouseci/localhost--2026_07_24_15_23_16.report.html
.lighthouseci/localhost--2026_07_24_15_23_16.report.json
.lighthouseci/localhost--2026_07_24_15_23_27.report.html
.lighthouseci/localhost--2026_07_24_15_23_27.report.json
.lighthouseci/localhost--2026_07_24_20_06_06.report.html
.lighthouseci/localhost--2026_07_24_20_06_06.report.json
.lighthouseci/localhost--2026_07_24_20_06_17.report.html
.lighthouseci/localhost--2026_07_24_20_06_17.report.json
.lighthouseci/localhost--2026_07_24_20_06_28.report.html
.lighthouseci/localhost--2026_07_24_20_06_28.report.json
.lighthouseci/localhost--2026_07_24_20_08_07.report.html
.lighthouseci/localhost--2026_07_24_20_08_07.report.json
.lighthouseci/localhost--2026_07_24_20_08_18.report.html
.lighthouseci/localhost--2026_07_24_20_08_18.report.json
.lighthouseci/localhost--2026_07_24_20_08_28.report.html
.lighthouseci/localhost--2026_07_24_20_08_28.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_14_21_47.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_14_21_47.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_14_21_58.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_14_21_58.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_14_22_08.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_14_22_08.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_15_23_37.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_15_23_37.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_15_23_48.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_15_23_48.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_15_23_58.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_15_23_58.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_20_06_38.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_20_06_38.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_20_06_48.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_20_06_48.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_20_06_59.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_20_06_59.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_20_08_39.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_20_08_39.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_20_08_49.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_20_08_49.report.json
.lighthouseci/localhost-vehiculos-2026_07_24_20_08_59.report.html
.lighthouseci/localhost-vehiculos-2026_07_24_20_08_59.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_19.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_19.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_30.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_30.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_41.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_41.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_09.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_09.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_19.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_19.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_30.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_30.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_11.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_11.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_24.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_24.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_36.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_36.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_10.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_10.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_21.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_21.report.json
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_32.report.html
.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_32.report.json
.lighthouseci/manifest.json
.mcp.json
ARQUITECTURA.md
CLAUDE.md
LDD.md
README.md
REVISION.md
data/leads.jsonl
data/strings.json
design-system/catalogoauto/MASTER.md
e2e/a11y.spec.ts
e2e/catalog.spec.ts
e2e/content-sections.spec.ts
e2e/detalle.spec.ts
e2e/featured.spec.ts
e2e/forms.spec.ts
e2e/helpers.ts
e2e/hero.spec.ts
e2e/home.spec.ts
e2e/motion.spec.ts
e2e/qa-gate.spec.ts
e2e/seo.spec.ts
e2e/shell.spec.ts
e2e/smoke.spec.ts
eslint.config.mjs
historial_prompts.md
idea.md
lighthouserc.js
next-env.d.ts
package-lock.json
package.json
playwright.config.ts
postcss.config.mjs
prompts/001-setup-versiones-fijadas-git-y-claude.md
prompts/002-fundacion-visual-tokens-dual-tailwin.md
prompts/003-contenido-estatico-globals-y-colecci.md
prompts/004-contenido-de-vehiculos-helpers-de-da.md
prompts/005-assets-por-codigo-logo-atmosfera-ren.md
prompts/006-libreria-ui-base-canonicos-pricetag.md
prompts/007-arnes-de-verificacion-playwright-che.md
prompts/008-shell-navshell-mobilemenu-footershel.md
prompts/009-todas-las-secciones-de-home-version.md
prompts/010-rutas-de-catalogo-y-detalle-version.md
prompts/011-qa-gate-del-esqueleto-navegable.md
prompts/012-hero-quicksearch-skin-final-sec-01.md
prompts/013-catalogo-destacado-vehiclecard-barra.md
prompts/014-como-funciona-diferenciales-testimon.md
prompts/015-formularios-end-to-end-pagina-de-gra.md
prompts/016-catalogo-vehiculos-filtersidebar-por.md
prompts/017-detalle-del-vehiculo-gallery-speclis.md
prompts/018-seo-og-por-codigo-json-ld-sitemap-ro.md
prompts/019-qa-gate-del-producto-animaciones-acc.md
prompts/020-qa-integral-contra-el-ldd-cross-engi.md
prompts/021-build-de-produccion-cierre-de-fase-1.md
prompts-raw.md
public/fonts/OFL.txt
public/fonts/space-grotesk-latin-ext-wght-normal.woff2
public/fonts/space-grotesk-latin-wght-normal.woff2
run-local.sh
scripts/check-content.ts
scripts/check-tokens.sh
src/app/(frontend)/error.tsx
src/app/(frontend)/globals.css
src/app/(frontend)/icon.svg
src/app/(frontend)/layout.tsx
src/app/(frontend)/not-found.tsx
src/app/(frontend)/opengraph-image.tsx
src/app/(frontend)/page.tsx
src/app/(frontend)/sitemap.ts
src/app/(frontend)/tokens.css
src/app/robots.ts
src/components/blocks/ContactCta.tsx
src/components/blocks/ContactForm.tsx
src/components/blocks/Differentiators.tsx
src/components/blocks/Faq.tsx
src/components/blocks/FeaturedCatalog.tsx
src/components/blocks/Hero.tsx
src/components/blocks/HowItWorks.tsx
src/components/blocks/Related.tsx
src/components/blocks/Reveal.tsx
src/components/blocks/TasacionForm.tsx
src/components/blocks/Testimonials.tsx
src/components/blocks/TrustBar.tsx
src/components/ui/Accordion.tsx
src/components/ui/Avatar.tsx
src/components/ui/Badge.tsx
src/components/ui/Button.tsx
src/components/ui/Card.tsx
src/components/ui/Counter.tsx
src/components/ui/Field.tsx
src/components/ui/FilterSidebar.tsx
src/components/ui/FooterShell.tsx
src/components/ui/Gallery.tsx
src/components/ui/Icon.tsx
src/components/ui/LeadTracker.tsx
src/components/ui/MobileMenu.tsx
src/components/ui/Modal.tsx
src/components/ui/NavScroll.tsx
src/components/ui/NavShell.tsx
src/components/ui/PriceTag.tsx
src/components/ui/QuickSearch.tsx
src/components/ui/ResultsCount.tsx
src/components/ui/Skeleton.tsx
src/components/ui/SortSelect.tsx
src/components/ui/SpecList.tsx
src/components/ui/Stagger.tsx
src/components/ui/ThemeToggle.tsx
src/components/ui/VehicleCard.tsx
src/components/ui/WhatsAppButton.tsx
… (árbol truncado)
```
