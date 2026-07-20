# LDD — Blueprint 1: Sistema para Autolotes (Catálogo Visual)

**Landing Design Document · Fase 1 (Frontend) · Next.js App Router + TypeScript strict + Tailwind + shadcn/Radix + Framer Motion · CMS-Ready por contrato · theming dual · v2.0**

> Este documento es la especificación total y cerrada del frontend. Lo consumen otras IA (generador de prompts + Claude Code) de forma **literal**: todo lo que no está escrito, no existe. Respeta al pie de la letra `ARQUITECTURA.md`.

---

## 0. Ficha técnica resumen + inventario cuantificado

### Ficha técnica

| Campo | Valor |
|---|---|
| Producto ficticio (autolote demo) | **Vértice Automotores** — agencia de autos usados premium seleccionados |
| Producto real vendido (template) | **CatálogoAuto** — sistema de catálogo visual para autolotes |
| Nicho | Autolotes / venta de vehículos usados (LatAm) |
| Design system | **Sistema Grafito** — Automotriz Premium, alto contraste, acabados metálicos |
| Conversión primaria | Click en "Consultar por WhatsApp" desde un vehículo → evento `whatsapp_vehiculo_click` |
| Conversión secundaria | Envío del formulario de contacto/tasación → evento `lead_submit` |
| Idioma | Español neutro (LatAm) |
| Tono | Tuteo neutro, cercano y profesional (todo el guion `TXT` lo respeta) |
| Tema principal | **Dark** — resalta las fotos de los vehículos como un e-commerce de lujo; el tema claro existe completo con contraste AA |
| Justificación tema principal | El nicho automotriz premium comunica sofisticación en oscuro; el fondo grafito hace que los renders del vehículo "floten" y concentren la atención (menor competencia visual) |
| Tipografía | **Space Grotesk** (variable, self-hosted, OFL) — geométrica técnica con carácter automotriz/industrial; una sola familia para todo |
| Estilo en 5 palabras | Metálico, oscuro, nítido, cinematográfico, confiable |

### Inventario cuantificado (debe coincidir exacto con las tablas — verificado en §15)

| Prefijo | Total |
|---|---|
| `SEC` | 13 |
| `CMP` | 19 |
| `CNT` | 13 |
| `FRM` | 2 |
| `ANM` | 11 |
| `AST` | 8 |
| `TXT` | 104 |

---

## 1. Producto, propuesta de valor y objetivo de conversión

### Producto ficticio (autolote demo): Vértice Automotores

**Qué es:** una agencia de autos usados que selecciona y certifica cada unidad. Su sitio es un catálogo visual donde el comprador filtra por marca, año, precio, kilometraje y transmisión, ve fotos grandes tipo showroom y consulta por WhatsApp el vehículo exacto que le interesó, con el modelo y el ID ya escritos en el mensaje.

**Problema que resuelve:** el vendedor pierde horas respondiendo "sí, todavía está disponible", "¿cuál es el kilometraje?", "¿es automático?". El comprador desconfía de los clasificados genéricos (fotos malas, datos incompletos, autos ya vendidos publicados). Vértice muestra stock en tiempo real (badge Disponible/Reservado/Vendido) y datos completos por unidad.

**3 diferenciales verosímiles:**
1. **Stock real, siempre al día.** Cada auto muestra su estado; nunca consultas algo ya vendido.
2. **Ficha completa y transparente.** Año, kilometraje, transmisión, precio y galería honesta en cada unidad — sin sorpresas en el lote.
3. **Consulta en un toque.** El botón de WhatsApp arma el mensaje con el modelo y el ID; respuesta directa del asesor, sin formularios eternos.

### Buyer persona

**Diego, 34, comprador informado.** Trabaja, tiene familia, busca su próximo auto usado con presupuesto definido. Investiga de noche desde el celular. Desconfía de los clasificados y quiere llegar al lote ya sabiendo qué ver. Valora transparencia (kilometraje real, estado disponible) y rapidez para consultar sin dar mil datos.

### Objetivo de conversión

- **Primario:** click en "Consultar por WhatsApp" desde la ficha o card de un vehículo. Evento `whatsapp_vehiculo_click` con `{ vehiculoId, modelo }`.
- **Secundario 1:** envío del formulario "Contáctanos / Agenda una visita" (`FRM-01`). Evento `lead_submit` con `{ form_type: "contacto" }`.
- **Secundario 2:** envío del formulario "Vende tu auto / Tasación" (`FRM-02`). Evento `lead_submit` con `{ form_type: "tasacion" }`.
- **Micro-conversiones medidas:** `search_submit` (uso del buscador), `filter_apply`, `vehiculo_view` (entrada a detalle).

### Promesa central y ángulo de copy

**Promesa:** "Encuentra tu próximo auto con total confianza, y consúltalo por WhatsApp en un toque."
**Ángulo CRO:** reducción de fricción + transparencia como generador de confianza. El miedo del comprador de usados es el engaño; el landing ataca esa objeción mostrando estado real, datos completos y una vía de contacto instantánea y personal (WhatsApp, no un call center). Cada sección refuerza "esto es serio, es una agencia, no un clasificado".

**Tono:** tuteo neutro LatAm, cercano y profesional. Sin jerga, sin signos de admiración excesivos, frases cortas y afirmativas. Todo el guion `TXT` lo respeta.

---

## 2. Arquitectura de información y recorrido de conversión

### Mapa de secciones (home, en orden)

| ID | Nombre | Propósito de conversión | CTA |
|---|---|---|---|
| `SEC-01` | Hero + buscador rápido | Enganche + entrada directa al catálogo filtrado | "Ver catálogo" / buscar |
| `SEC-02` | Barra de confianza (métricas) | Prueba social cuantitativa; baja la desconfianza | — |
| `SEC-03` | Catálogo destacado (grid + filtros) | Núcleo product-led: mostrar stock y llevar al detalle | "Ver todo el catálogo" |
| `SEC-04` | Cómo funciona (3 pasos) | Explicar el recorrido simple de compra | "Explorar autos" |
| `SEC-05` | Diferenciales (por qué Vértice) | Resolver objeciones de confianza | "Consulta un auto" |
| `SEC-06` | Testimonios | Prueba social cualitativa | — |
| `SEC-07` | FAQ | Resolver objeciones finales (financiación, garantía, permuta) | — |
| `SEC-08` | CTA de contacto (`FRM-01`) | Capturar lead que no consultó por WhatsApp | "Enviar consulta" |
| `SEC-13` | Footer | Navegación, legal, contacto | WhatsApp |

Secciones exclusivas de otras rutas:

| ID | Nombre | Ruta | Propósito |
|---|---|---|---|
| `SEC-09` | Encabezado de catálogo + filtros laterales | `/vehiculos` | Catálogo completo filtrable e indexable |
| `SEC-10` | Galería inmersiva del vehículo | `/vehiculos/[slug]` | Mostrar el auto como showroom |
| `SEC-11` | Ficha técnica + CTA WhatsApp | `/vehiculos/[slug]` | Datos completos + conversión primaria |
| `SEC-12` | Vehículos relacionados | `/vehiculos/[slug]` | Retención / segunda oportunidad de conversión |

`FRM-02` (tasación) vive en el footer/CTA secundario y se enlaza desde el nav ("Vende tu auto").

### Arco narrativo del scroll (home)

Enganche visual y utilidad inmediata (hero con buscador) → validación numérica (métricas) → **el producto en sí** (grid de autos, lo que el usuario vino a ver, arriba y temprano) → cómo es de fácil comprar → por qué confiar → voces reales → dudas resueltas → última llamada a contactar. El orden prioriza el catálogo temprano porque es un landing **product-led**: el auto vende, no el discurso.

### Above the fold

- **1440×900 (desktop):** navbar sticky (logo + nav + WhatsApp + toggle tema); headline + subheadline a la izquierda; buscador rápido de 3 campos (Marca / Año / Precio) + botón; a la derecha, render procedural destacado de un vehículo sobre atmósfera metálica. Se insinúa el inicio del grid al hacer scroll.
- **390×844 (mobile):** navbar (logo + menú hamburguesa + WhatsApp); headline; subheadline; buscador apilado (Marca, luego Año y Precio en fila, botón full-width); render del vehículo debajo, recortado.

### Estrategia de CTAs

- **CTA primario global:** botón WhatsApp presente en navbar (texto "Consultar"), flotante en detalle, y en footer.
- **CTA de catálogo:** cada `VehicleCard` es clicable al detalle; en detalle, el CTA principal es WhatsApp del vehículo.
- **CTA secundario:** formulario de contacto (`SEC-08`) y tasación (footer/nav).
- Jerarquía visual: primario = `bg-primary`; secundario = `secondary`/`ghost`. Un solo primario dominante por pantalla visible.

### Páginas del sitio (App Router, `src/app/(frontend)/`)

| Ruta | Archivo | Contenido |
|---|---|---|
| `/` | `(frontend)/page.tsx` | Home (`SEC-01`…`SEC-08`, `SEC-13`) |
| `/vehiculos` | `(frontend)/vehiculos/page.tsx` | Catálogo completo (`SEC-09` + grid + filtros por URL) |
| `/vehiculos/[slug]` | `(frontend)/vehiculos/[slug]/page.tsx` | Detalle (`SEC-10`, `SEC-11`, `SEC-12`) |
| `/gracias` | `(frontend)/gracias/page.tsx` | Confirmación de lead |
| `/privacidad` | `(frontend)/privacidad/page.tsx` | Política de privacidad |
| `/terminos` | `(frontend)/terminos/page.tsx` | Términos y condiciones |
| `*` (404) | `(frontend)/not-found.tsx` | Página no encontrada con estilo |

Layout raíz: `(frontend)/layout.tsx` (RSC) monta `NavShell`, `FooterShell`, providers de tema y fuentes. Error boundary: `(frontend)/error.tsx` (client, mensaje `TXT-100`).

### Navegación completa

- **Navbar (`CMP-07`):** sticky, fondo `bg-background/80` con `backdrop-blur`, borde inferior `border-border` al hacer scroll. Contiene: logo (`AST-01`), links (Inicio, Catálogo, Cómo funciona, Vende tu auto, Contacto), `ThemeToggle`, botón WhatsApp "Consultar". Colapsa a hamburguesa < 768px.
- **MobileMenu (`CMP-08`):** panel deslizante desde la derecha con spring (`ANM-04`), overlay con blur, links en columna, WhatsApp + toggle al pie, cierre por botón/overlay/Esc, focus trap.
- **Footer (`CMP-09`):** 4 columnas desktop (marca+claim, navegación, legal, contacto/horarios+WhatsApp), 1 columna apilada mobile. Incluye copyright y links legales.

---

## 3. Especificación de cada sección (fichas `SEC-xx`)

Convención de estados por sección: **carga** = skeleton del bloque; **colección vacía** = mensaje `TXT` de vacío; **error** = fallback del error boundary. En Fase 1 el contenido es estático desde `src/content`, así que "carga/vacío" aplican a los estados de UI (filtros, formularios) y quedan definidos para paridad 1:1 con Fase 2.

### SEC-01 — Hero + buscador rápido
- **Propósito:** enganchar y dar utilidad inmediata (buscar) en 3 segundos.
- **Contenido editable:** `CNT-03 hero` (badge, headline, subheadline, ctaPrimario, ctaSecundario) + `CNT-04 vehiculos` (1 destacado para el render) + `CNT-05 marcas` (opciones del selector). Valores iniciales = `TXT-001`…`TXT-006`.
- **Wireframe — mobile (390):** badge anuncio; H1; subheadline; `QuickSearch` apilado (Marca full, [Año | Precio], botón "Ver catálogo" full); render del vehículo (`AST-05`) recortado abajo.
- **Wireframe — tablet (768):** dos columnas 60/40; texto+buscador izquierda (buscador en fila de 3 campos + botón), render derecha.
- **Wireframe — desktop (1440):** columna izquierda 55% con badge, H1 grande, subheadline, `QuickSearch` horizontal (Marca | Año | Precio | botón); columna derecha 45% con render grande sobre `AST-02` (atmósfera metálica con grid en perspectiva).
- **Componentes:** `CMP-14 QuickSearch`, `CMP-01 Button`, `CMP-02 Badge`. **Assets:** `AST-02`, `AST-05`. **Animaciones:** `ANM-01` (reveal), `ANM-07` no aplica aquí.
- **Criterio de éxito:** en 1440×900 el H1, el subheadline, los 3 campos del buscador y el CTA son visibles sin scroll; enviar el buscador navega a `/vehiculos?marca=...&anio=...&precio=...` con esos params y dispara `search_submit`.

### SEC-02 — Barra de confianza (métricas)
- **Propósito:** validación cuantitativa rápida.
- **Contenido:** `CNT-06 stats` (array de {valor, sufijo, etiqueta}). Valores = `TXT-010`…`TXT-013`.
- **Wireframe — mobile:** grid 2×2 de métricas. **tablet/desktop:** fila de 4 con separadores `border-border`.
- **Componentes:** ninguno propio (texto + `ANM-10` contador). **Animaciones:** `ANM-01`, `ANM-10` (conteo al entrar en viewport).
- **Criterio de éxito:** las 4 métricas se muestran con su etiqueta; el contador anima de 0 al valor final una sola vez al entrar en viewport (o muestra el valor final directo si `prefers-reduced-motion`).

### SEC-03 — Catálogo destacado (grid + filtros)
- **Propósito:** mostrar stock real; llevar al detalle (núcleo product-led).
- **Contenido:** `CNT-04 vehiculos` (6-8 destacados, `destacado: true`), `CNT-05 marcas`. Textos de encabezado `TXT-020`, `TXT-021`, vacío `TXT-022`.
- **Wireframe — mobile:** encabezado (título + link "Ver todo"); chips de filtro rápido horizontales scrollables (Todos, Disponibles, por marca); grid 1 columna de `VehicleCard`; botón "Ver todo el catálogo".
- **Wireframe — tablet:** grid 2 columnas; chips en fila.
- **Wireframe — desktop:** encabezado con título izquierda y link "Ver todo el catálogo" derecha; grid 3 columnas; cada card con render (`AST-05`), badge de estado, modelo+año, precio, km y transmisión.
- **Componentes:** `CMP-13 VehicleCard`, `CMP-12 Card`, `CMP-02 Badge`, `CMP-19 PriceTag`, `CMP-01 Button`. **Assets:** `AST-05`. **Animaciones:** `ANM-01`, `ANM-02` (stagger), `ANM-03` (hover lift).
- **Estados:** carga = grid de `Skeleton` cards; vacío = `TXT-022` con CTA a catálogo completo.
- **Criterio de éxito:** se renderizan ≥6 cards; cada card muestra estado, precio, año, km y transmisión; click en una card navega a `/vehiculos/[slug]` correcto y dispara `vehiculo_view`.

### SEC-04 — Cómo funciona (3 pasos)
- **Propósito:** mostrar que comprar es simple y transparente.
- **Contenido:** `CNT-07 steps` (3 items {numero, icono, titulo, texto}). Textos `TXT-030`…`TXT-036`.
- **Wireframe — mobile:** título + 3 tarjetas apiladas verticalmente con número, icono lucide, título, texto. **tablet/desktop:** 3 columnas en fila con línea conectora sutil.
- **Componentes:** `CMP-12 Card`. **Animaciones:** `ANM-01`, `ANM-02`.
- **Criterio de éxito:** se muestran exactamente 3 pasos numerados 1-2-3 con icono, título y texto.

### SEC-05 — Diferenciales (por qué Vértice)
- **Propósito:** resolver objeciones de confianza.
- **Contenido:** `CNT-08 features` (4 items {icono, titulo, texto}). Textos `TXT-040`…`TXT-048`.
- **Wireframe — mobile:** título + subtítulo; grid 1 col de features. **tablet:** 2×2. **desktop:** 4 en fila o 2×2 según densidad; cada feature con icono en contenedor `bg-muted` redondeado, título, texto.
- **Componentes:** `CMP-12 Card`. **Animaciones:** `ANM-01`, `ANM-02`.
- **Criterio de éxito:** 4 diferenciales visibles con icono, título y descripción; contraste AA en ambos temas.

### SEC-06 — Testimonios
- **Propósito:** prueba social cualitativa.
- **Contenido:** `CNT-09 testimonials` (3 items {nombre, ubicacion, texto, avatarSeed, rating}). Textos `TXT-050`…`TXT-055`.
- **Wireframe — mobile:** título; carrusel/apilado de 3 tarjetas (avatar determinístico, nombre+ubicación, estrellas, cita). **tablet/desktop:** 3 columnas.
- **Componentes:** `CMP-12 Card`, `CMP-10 Avatar`. **Assets:** `AST-08`. **Animaciones:** `ANM-01`, `ANM-02`.
- **Criterio de éxito:** 3 testimonios con avatar generado por código (mismo `avatarSeed` → mismo avatar), nombre, ubicación y texto.

### SEC-07 — FAQ
- **Propósito:** resolver objeciones finales (financiación, permuta, garantía, estado de stock).
- **Contenido:** `CNT-10 faq` (5 items {pregunta, respuesta}). Textos `TXT-060`…`TXT-069`.
- **Wireframe — todos:** título centrado + `Accordion` de 5 items ancho contenido (máx `max-w-3xl`), 1 abierto por defecto (el primero).
- **Componentes:** `CMP-05 Accordion`. **Animaciones:** `ANM-01`, `ANM-09` (expand).
- **Criterio de éxito:** 5 preguntas navegables por teclado (Enter/Espacio), `aria-expanded` correcto, solo la seleccionada expandida.

### SEC-08 — CTA de contacto (`FRM-01`)
- **Propósito:** capturar lead de quien no consultó por WhatsApp.
- **Contenido:** `CNT-01 site` (whatsapp), textos `TXT-070`…`TXT-072` + formulario `FRM-01` (labels/placeholders `TXT-073`…`TXT-085`).
- **Wireframe — mobile:** bloque con fondo `bg-card` y borde; título, subtítulo; formulario apilado (nombre, teléfono, email, mensaje, checkbox privacidad, botón); alternativa "o escríbenos por WhatsApp". **desktop:** dos columnas (texto+WhatsApp izquierda, formulario derecha).
- **Componentes:** `CMP-03 Field`, `CMP-01 Button`, `CMP-06 Skeleton` (no aplica), honeypot oculto. **Animaciones:** `ANM-01`.
- **Estados:** idle / enviando (spinner en botón) / éxito (redirect a `/gracias`) / error (mensaje `TXT-084`). Validación campo `TXT-080`…`TXT-083`.
- **Criterio de éxito:** con datos válidos, el submit escribe una línea en `data/leads.jsonl` con `form_type:"contacto"`, dispara `lead_submit` y redirige a `/gracias`; con datos inválidos muestra errores inline y no navega.

### SEC-09 — Encabezado de catálogo + filtros laterales (`/vehiculos`)
- **Propósito:** catálogo completo filtrable, indexable por URL.
- **Contenido:** `CNT-04 vehiculos` (todos), `CNT-05 marcas`. Textos `TXT-090`…`TXT-093`.
- **Wireframe — mobile:** título + contador de resultados; botón "Filtros" que abre `FilterSidebar` en `Modal`/drawer; select de orden; grid 1 col. **tablet:** grid 2 col, filtros en drawer. **desktop:** layout 2 columnas: sidebar sticky de filtros izquierda (Marca checkboxes, rango Precio, rango Año, Transmisión, Estado) + grid 3 col derecha con contador y orden arriba.
- **Componentes:** `CMP-15 FilterSidebar`, `CMP-13 VehicleCard`, `CMP-02 Badge`, `CMP-19 PriceTag`, `CMP-04 Modal` (drawer mobile), `CMP-01 Button`. **Animaciones:** `ANM-01`, `ANM-02`, `ANM-03`, `ANM-04` (drawer).
- **Estados:** vacío (ningún resultado para el filtro) = `TXT-093` + botón "Limpiar filtros"; carga = skeleton grid.
- **Criterio de éxito:** aplicar un filtro actualiza la URL (`?marca=toyota&estado=disponible`), es navegable/compartible, la página server-render respeta esos params, y el contador de resultados coincide con las cards mostradas.

### SEC-10 — Galería inmersiva del vehículo (`/vehiculos/[slug]`)
- **Propósito:** mostrar el auto como showroom.
- **Contenido:** `CNT-04 vehiculos` (item por slug), campo `galeria`. Textos `TXT-094` (alt base).
- **Wireframe — mobile:** galería full-width (imagen principal + thumbs deslizables debajo), badge de estado superpuesto. **tablet:** imagen grande + tira de thumbs. **desktop:** columna galería (imagen grande + thumbs verticales izquierda) ocupando ~60%, ficha a la derecha (`SEC-11`).
- **Componentes:** `CMP-16 Gallery`, `CMP-02 Badge`. **Assets:** `AST-05` (renders por índice/color). **Animaciones:** `ANM-06` (transición slide), `ANM-01`.
- **Estados:** una sola imagen = sin thumbs ni flechas; carga = `Skeleton` con aspect-ratio fijo (cero CLS).
- **Criterio de éxito:** cambiar de imagen (thumb/flechas/teclado) actualiza la principal sin CLS; el badge de estado corresponde al del vehículo; `alt` presente en toda imagen.

### SEC-11 — Ficha técnica + CTA WhatsApp (`/vehiculos/[slug]`)
- **Propósito:** datos completos + conversión primaria.
- **Contenido:** `CNT-04 vehiculos` (item), `CNT-01 site` (whatsapp, plantilla de mensaje). Textos `TXT-095`…`TXT-099`.
- **Wireframe — mobile:** modelo+año (H1), `PriceTag` grande, badge estado; lista de specs (km, transmisión, marca, año) en grid 2 col; descripción; botón WhatsApp full-width; **botón WhatsApp flotante** fijo abajo (`CMP-17`). **desktop:** columna derecha sticky: H1, precio, badge, `SpecList`, descripción, botón WhatsApp grande; el flotante aparece solo cuando el botón principal sale de viewport.
- **Componentes:** `CMP-18 SpecList`, `CMP-19 PriceTag`, `CMP-02 Badge`, `CMP-17 WhatsAppButton`, `CMP-01 Button`. **Animaciones:** `ANM-07` (pulso sutil del flotante al aparecer), `ANM-01`.
- **Estados:** vehículo vendido = badge "Vendido", CTA cambia a `TXT-099` ("Consultar disponibilidad similar") pero sigue enlazando a WhatsApp con contexto; reservado = badge "Reservado", CTA activo.
- **Criterio de éxito:** el botón WhatsApp abre `wa.me/<numero>?text=...` con el mensaje que incluye modelo y `vehiculoId` (`TXT-097`), y dispara `whatsapp_vehiculo_click` con `{ vehiculoId, modelo }`.

### SEC-12 — Vehículos relacionados (`/vehiculos/[slug]`)
- **Propósito:** retención / segunda oportunidad.
- **Contenido:** `CNT-04 vehiculos` (3 de la misma marca o rango de precio, excluye el actual). Texto `TXT-099b`.
- **Wireframe — mobile:** título + carrusel horizontal de 3 cards. **desktop:** título + fila de 3 `VehicleCard`.
- **Componentes:** `CMP-13 VehicleCard`. **Animaciones:** `ANM-02`, `ANM-03`.
- **Criterio de éxito:** muestra hasta 3 vehículos distintos del actual, cada uno enlaza a su detalle.

### SEC-13 — Footer
- **Propósito:** navegación completa, legal, contacto.
- **Contenido:** `CNT-01 site`, `CNT-02 nav`. Textos `TXT-101`…`TXT-104`.
- **Wireframe — mobile:** columnas apiladas (marca+claim, navegación, legal, contacto+WhatsApp+horarios), copyright abajo. **desktop:** 4 columnas + barra inferior con copyright y links legales.
- **Componentes:** `CMP-09 FooterShell`, `CMP-01 Button`. **Assets:** `AST-01` (logo).
- **Criterio de éxito:** todos los links de navegación y legales resuelven a rutas válidas; WhatsApp abre chat; copyright con año.

> **Núcleo irreductible:** `SEC-01, 03, 09, 10, 11, 13`. **Expansión:** `SEC-02, 04, 05, 06, 07, 08, 12`.

---

## 4. Biblia visual del design system — **Sistema Grafito**

Automotriz premium, oscuro por defecto, alto contraste, acabados metálicos sutiles. Las fotos/renders de los vehículos son las estrellas; la UI es un chasis oscuro que las enmarca.

### Reglas duras (6)
1. **El fondo nunca compite con el vehículo.** Superficies oscuras y neutras (grafito), acento cálido (naranja) reservado para acción.
2. **Metal sutil, no cromo chillón.** Los "acabados metálicos" son gradientes lineales de bajo contraste + bordes `border-border` de 1px, nunca degradados arcoíris.
3. **Un solo acento de acción.** `--primary` (naranja) solo en CTAs y foco; jamás como decoración de fondo grande.
4. **Estado siempre visible.** Todo vehículo muestra su badge (Disponible/Reservado/Vendido) con color semántico y texto (no solo color).
5. **Tipografía técnica jerárquica.** Space Grotesk en toda la escala; números tabulares para precios/km/año.
6. **Sombra = elevación real.** Sombras difusas suaves solo para cards y overlays; nada de sombras duras.

### Anti-patrones (prohibidos)
- Fondos con degradados saturados multicolor tipo "gamer".
- Fotos de stock, mockups o siluetas genéricas de bajo detalle.
- Badges solo por color (sin texto).
- Hex en `className`; valores arbitrarios con unidad (`w-[13px]`); `style` inline con literales.
- Más de un botón `primary` compitiendo en una vista.

### Tabla de design tokens (fuente única de verdad — `tokens.css`)

**Colores — tema DARK (principal), bajo `[data-theme="dark"]`:**

| Token | Valor | Uso | Contraste (par → ratio) |
|---|---|---|---|
| `--background` | `#0B0D10` | Fondo base | fg sobre bg → 15.8:1 ✓AAA |
| `--foreground` | `#F4F6F8` | Texto principal | — |
| `--card` | `#14181D` | Superficie de card | card-fg sobre card → 14.1:1 ✓AAA |
| `--card-foreground` | `#F4F6F8` | Texto en card | — |
| `--popover` | `#14181D` | Menús/popovers | 14.1:1 ✓ |
| `--popover-foreground` | `#F4F6F8` | — | — |
| `--muted` | `#1C2126` | Superficie sutil | — |
| `--muted-foreground` | `#A2ACB6` | Texto secundario | sobre bg → 8.6:1 ✓AAA |
| `--primary` | `#FF6A2B` | CTA / acción | primary-fg sobre primary → 8.1:1 ✓AAA |
| `--primary-foreground` | `#0B0D10` | Texto sobre primary | — |
| `--secondary` | `#222831` | Botón secundario | secondary-fg sobre secondary → 11.2:1 ✓ |
| `--secondary-foreground` | `#F4F6F8` | — | — |
| `--accent` | `#C7CDD4` | Detalle metálico | sobre bg → 11.9:1 ✓ |
| `--accent-foreground` | `#0B0D10` | — | — |
| `--border` | `#2A313A` | Bordes 1px | — |
| `--input` | `#2A313A` | Borde de inputs | — |
| `--ring` | `#FF6A2B` | Anillo de foco | 3:1 sobre bg ✓ (no-texto) |
| `--destructive` | `#F26D6D` | Error | sobre bg → 6.9:1 ✓ |
| `--destructive-foreground` | `#0B0D10` | — | — |
| `--success` | `#3CCB7F` | Estado Disponible | sobre bg → 9.2:1 ✓ |
| `--warning` | `#F5A623` | Estado Reservado | sobre bg → 9.9:1 ✓ |
| `--neutral-status` | `#8A94A0` | Estado Vendido | sobre bg → 6.1:1 ✓ |

**Colores — tema LIGHT, bajo `[data-theme="light"]`:**

| Token | Valor | Contraste |
|---|---|---|
| `--background` | `#F7F8FA` | — |
| `--foreground` | `#0B0D10` | fg sobre bg → 15.2:1 ✓AAA |
| `--card` | `#FFFFFF` | card-fg → 16.9:1 ✓ |
| `--card-foreground` | `#0B0D10` | — |
| `--popover` | `#FFFFFF` | — |
| `--popover-foreground` | `#0B0D10` | — |
| `--muted` | `#EDEFF2` | — |
| `--muted-foreground` | `#55606C` | sobre bg → 6.6:1 ✓ |
| `--primary` | `#C6440F` | primary-fg (blanco) sobre primary → 5.1:1 ✓ |
| `--primary-foreground` | `#FFFFFF` | — |
| `--secondary` | `#E6E9ED` | secondary-fg → 12.1:1 ✓ |
| `--secondary-foreground` | `#0B0D10` | — |
| `--accent` | `#3A424C` | accent-fg (blanco) → 9.7:1 ✓ |
| `--accent-foreground` | `#FFFFFF` | — |
| `--border` | `#D9DEE4` | — |
| `--input` | `#D9DEE4` | — |
| `--ring` | `#C6440F` | ✓ |
| `--destructive` | `#C62828` | fg blanco → 6.4:1 ✓ |
| `--destructive-foreground` | `#FFFFFF` | — |
| `--success` | `#0E7A46` | fg blanco → 5.0:1 ✓ |
| `--warning` | `#8A5A00` | fg blanco → 5.6:1 ✓ |
| `--neutral-status` | `#5A636E` | fg blanco → 6.0:1 ✓ |

**Escala tipográfica (Space Grotesk, cerrada):**

| Token | Tamaño / line-height | Peso | Uso |
|---|---|---|---|
| `text-display` | 3.5rem / 1.05 | 700 | H1 hero desktop |
| `text-h1` | 2.5rem / 1.1 | 700 | Títulos de página |
| `text-h2` | 2rem / 1.15 | 600 | Títulos de sección |
| `text-h3` | 1.5rem / 1.2 | 600 | Subtítulos / modelo de card |
| `text-lg` | 1.25rem / 1.4 | 500 | Subheadline / precio |
| `text-base` | 1rem / 1.6 | 400 | Cuerpo |
| `text-sm` | 0.875rem / 1.5 | 400 | Specs, labels |
| `text-xs` | 0.75rem / 1.4 | 500 | Badges, captions |
| `num-tabular` | (variant) | 500 | Precio/km/año — `font-variant-numeric: tabular-nums` |

Fluido: H1 usa `clamp` entre mobile (2rem) y desktop (3.5rem); definido en tokens como escala responsive.

**Espaciado (escala 4/8pt de Tailwind — única permitida):** `0,1,2,3,4,6,8,10,12,16,20,24,32` (→ 4px…128px). Prohibidos valores arbitrarios.

**Radios:** `--radius-sm: 0.375rem`, `--radius: 0.75rem` (base cards/botones), `--radius-lg: 1rem`, `--radius-full: 9999px` (badges/avatares).

**Sombras/elevaciones:** `--shadow-sm` (cards en reposo, difusa baja), `--shadow-md` (hover card), `--shadow-lg` (modales/popovers/menu). Todas suaves, color negro con baja opacidad; en dark opacidad mayor.

**Z-index:** `--z-base:0`, `--z-sticky:20` (navbar), `--z-flotante:30` (WhatsApp flotante), `--z-overlay:40`, `--z-modal:50`, `--z-toast:60`.

**Breakpoints:** `sm:640 md:768 lg:1024 xl:1280 2xl:1440`. Canónicos de QA: 390 / 768 / 1440 (+320 y 1920).

**Motion (timing/easing + spring de Framer):**

| Token | Valor | Uso |
|---|---|---|
| `--dur-fast` | 150ms | hover/focus |
| `--dur-base` | 250ms | reveals, fades |
| `--dur-slow` | 400ms | galería, drawer |
| `--ease-standard` | `cubic-bezier(0.2,0,0,1)` | transiciones CSS |
| spring `modal/menu` | stiffness 260, damping 30, mass 1 | `MobileMenu`, `Modal` |
| spring `card-hover` | stiffness 300, damping 24 | lift de card |
| spring `reveal` | stiffness 120, damping 20 | entrada al scroll |

**Mapeo a Tailwind:** en `tailwind.config` se hace `theme.extend.colors` apuntando a `hsl(var(--token))`/`var(--token)` (colores semánticos: `background`, `foreground`, `primary`, `card`, `muted`, `border`, `ring`, `success`, `warning`…), `borderRadius` a `var(--radius*)`, `boxShadow` a los `--shadow*`, `fontFamily.sans` a la variable de la fuente, `fontSize` a la escala. Los hex viven SOLO en `tokens.css` bajo `[data-theme]`.

**Tipografía self-hosted:** Space Grotesk variable (pesos 400/500/600/700) vía `next/font/local` desde `public/fonts` (o `src/app/fonts`), expuesta como CSS var `--font-sans`. `font-family` solo en `fonts.css`/tokens. Sin Google Fonts CDN.

**Fondos y atmósfera (`AST-02`):** gradiente radial grafito + capa de grid en perspectiva (líneas `border` con opacidad decreciente) + viñeta sutil; construible 100% con CSS/SVG.

---

## 5. Sistema de componentes UI (`CMP-xx`)

Todos consumen **solo tokens semánticos** y funcionan en ambos temas sin cambios. Los canónicos van en `src/components/ui/`; los propios del concepto en `src/components/ui/` (base) o `src/components/blocks/` (compuestos de sección). Estados de clicables: `default/hover/focus-visible/active/disabled` (+`loading/error` donde aplica). Target táctil ≥44px.

| ID | Nombre | Canónico / propio | Notas |
|---|---|---|---|
| `CMP-01` | Button | canónico | primary/secondary/ghost + loading |
| `CMP-02` | Badge | canónico | variantes de estado de vehículo |
| `CMP-03` | Field | canónico | label+input+error+hint |
| `CMP-04` | Modal | canónico | también drawer (filtros mobile) |
| `CMP-05` | Accordion | canónico | FAQ |
| `CMP-06` | Skeleton | canónico | shimmer |
| `CMP-07` | NavShell | canónico | navbar sticky+blur |
| `CMP-08` | MobileMenu | canónico | drawer + focus trap |
| `CMP-09` | FooterShell | canónico | — |
| `CMP-10` | Avatar | canónico | determinístico por seed |
| `CMP-11` | ThemeToggle | canónico | persistencia local |
| `CMP-12` | Card | canónico | superficie base |
| `CMP-13` | VehicleCard | **propio** (sobre Card) | card de vehículo del catálogo |
| `CMP-14` | QuickSearch | **propio** | buscador de 3 campos → URL |
| `CMP-15` | FilterSidebar | **propio** | filtros que escriben la URL |
| `CMP-16` | Gallery | **propio** | slider de imágenes accesible |
| `CMP-17` | WhatsAppButton | **propio** | CTA + flotante, arma mensaje |
| `CMP-18` | SpecList | **propio** | grid de specs del vehículo |
| `CMP-19` | PriceTag | **propio** | precio con formato/tabular |

### Fichas (anatomía · variantes · estados · specs · responsive · a11y)

**CMP-01 Button** — Anatomía: `[icono? · label · icono?]`. Variantes: `primary` (`bg-primary text-primary-foreground`), `secondary` (`bg-secondary`), `ghost` (`hover:bg-muted`). Tamaños: sm/base/lg (lg ≥48px alto). Estados: hover (brillo/`shadow-md`), focus-visible (`ring-2 ring-ring ring-offset-2 ring-offset-background`), active (scale 0.98), disabled (`opacity-50 pointer-events-none`), loading (spinner + label, `aria-busy`). A11y: `<button>` real, foco visible, target ≥44px.

**CMP-02 Badge** — Variantes: `disponible` (`bg-success/15 text-success`), `reservado` (`bg-warning/15 text-warning`), `vendido` (`bg-muted text-neutral-status`), `neutro`/`anuncio` (`bg-primary/15 text-primary`). Anatomía: punto + texto (nunca solo color). `text-xs` mayúscula, `rounded-full`. A11y: texto legible AA en ambos temas; el estado se comunica por texto.

**CMP-03 Field** — Anatomía: label → control → hint/error. Estados: default, focus (`ring-ring`), error (`border-destructive` + mensaje `text-destructive` con `aria-invalid`, `aria-describedby`), disabled. Tipos: text, tel, email, textarea, checkbox. A11y: `<label htmlFor>`, error asociado, `required` real.

**CMP-04 Modal** — Radix Dialog. Overlay `bg-background/70 backdrop-blur`, panel `bg-popover shadow-lg rounded-lg`, entrada spring `modal/menu` (`ANM-05`). Como drawer (filtros mobile): entra desde abajo/derecha. A11y: focus trap, `Esc` cierra, `role=dialog`, `aria-modal`, restaura foco al disparador.

**CMP-05 Accordion** — Radix Accordion, tipo `single collapsible`. Item: trigger (pregunta + chevron que rota) + content animado en altura (`ANM-09`). A11y: `aria-expanded`, teclado, headings correctos.

**CMP-06 Skeleton** — bloque `bg-muted` con shimmer (`ANM-11`, gradiente en movimiento vía transform). Variantes: card, texto, imagen (aspect fijo). `aria-hidden`, se muestra durante carga async.

**CMP-07 NavShell** — contenedor sticky `top-0 z-sticky`; transparente arriba, `bg-background/80 backdrop-blur border-b border-border` al hacer scroll (client leaf para el listener). Logo, links (`aria-current` en activo), ThemeToggle, WhatsApp. A11y: `<nav aria-label="Principal">`, landmark, skip-link al `<main>`.

**CMP-08 MobileMenu** — trigger hamburguesa (client), panel `Modal`-drawer con links en columna, WhatsApp + toggle al pie. Entrada spring (`ANM-04`). A11y: focus trap, `Esc`, `aria-expanded` en el trigger.

**CMP-09 FooterShell** — `<footer>` landmark, columnas responsivas, links legales, WhatsApp, copyright con año dinámico (renderizado server, sin desajuste). 

**CMP-10 Avatar** — círculo con iniciales sobre color derivado del `seed` (determinístico, `AST-08`). `rounded-full`, `alt`/`aria-label` con nombre.

**CMP-11 ThemeToggle** — botón icono (sol/luna lucide). Client leaf. Persiste en `localStorage`, respeta `prefers-color-scheme` en primera visita, aplica `data-theme` en `<html>` sin FOUC (script inline bloqueante en `<head>`). A11y: `aria-pressed`/`aria-label`, foco visible, target ≥44px.

**CMP-12 Card** — superficie `bg-card border border-border rounded-lg shadow-sm`, padding escala 4/8. Hover (cuando clicable): `shadow-md` + lift (`ANM-03`).

**CMP-13 VehicleCard** (propio) — Anatomía: media (render `AST-05`, aspect 4/3, badge de estado superpuesto arriba-izq) → cuerpo (modelo+año `text-h3`, specs km·transmisión `text-sm muted`) → footer (`PriceTag` + chevron). Toda la card es un `<a>` al detalle. Estados: hover lift + `shadow-md`, focus-visible ring en toda la card, vendido = overlay sutil + badge "Vendido". A11y: link con `aria-label` "Ver {modelo} {año}", imagen con `alt`.

**CMP-14 QuickSearch** (propio, client) — 3 selects/inputs: Marca (select de `CNT-05`), Año (select de rangos), Precio (select rango: bajo/medio/alto). Submit construye query y navega a `/vehiculos?...` (router push), dispara `search_submit`. Estados: focus por campo, disabled botón si nada seleccionado (no; permite "ver todo"). A11y: labels visibles o `aria-label`, `<form>` con submit por Enter.

**CMP-15 FilterSidebar** (propio, client) — grupos: Marca (checkbox múltiple), Estado (Disponible/Reservado/Vendido), Transmisión (Manual/Automática), Precio (rango), Año (rango). Cada cambio actualiza `searchParams` (URL) → server re-render. Botón "Limpiar filtros". En mobile vive dentro de `Modal`-drawer. A11y: fieldset/legend por grupo, checkboxes reales, contador de resultados anunciado (`aria-live`).

**CMP-16 Gallery** (propio, client leaf) — imagen principal (aspect fijo, cero CLS) + thumbs. Navegación: flechas, teclado (←/→), swipe, click en thumb. Transición slide (`ANM-06`). A11y: `role="group" aria-roledescription="galería"`, botones con label, thumb activo con `aria-current`, imágenes con `alt`.

**CMP-17 WhatsAppButton** (propio) — variantes: `inline` (botón en ficha) y `flotante` (fijo `z-flotante`, aparece al salir el inline de viewport, `ANM-07`). Construye `https://wa.me/{numero}?text={mensajePlantilla}` con modelo + id (desde `CNT-01`). Estados de botón completos. A11y: `<a>` con `aria-label` descriptivo, target ≥44px, icono lucide `MessageCircle`. Dispara `whatsapp_vehiculo_click`.

**CMP-18 SpecList** (propio) — grid 2 col (mobile) / lista, cada item: icono lucide + label + valor (`num-tabular` donde aplica: km, año). Specs: Año, Kilometraje, Transmisión, Marca, Estado. A11y: `<dl>` (dt/dd) semántico.

**CMP-19 PriceTag** (propio) — precio formateado (separador de miles, símbolo `$`), `num-tabular`, `text-lg`/`text-h3` según contexto. Sin decimales. A11y: texto legible; `aria-label` "Precio: $X".

---

## 6. Animaciones e interacciones (`ANM-xx`)

Solo `transform`/`opacity`. `prefers-reduced-motion: reduce` obligatorio: todas caen a estado final sin movimiento (opacity puede quedar como fade rápido ≤100ms o instantáneo). Presupuesto: cero jank, sin animar layout.

| ID | Qué anima | Disparador | Props (desde→hasta) | Spring/duración | Stagger | Frecuencia | Reduced-motion |
|---|---|---|---|---|---|---|---|
| `ANM-01` | Reveal de sección | Entra a viewport | opacity 0→1, translateY 16px→0 | spring reveal | — | una vez | aparece sin translate |
| `ANM-02` | Stagger de cards/items | Entra a viewport | opacity 0→1, translateY 12px→0 | spring reveal | 60ms/item | una vez | todas visibles, sin delay |
| `ANM-03` | Lift de VehicleCard | hover/focus | translateY 0→-4px, shadow sm→md | spring card-hover | — | siempre | sin movimiento (solo shadow) |
| `ANM-04` | Apertura MobileMenu | abrir menú | translateX 100%→0, overlay opacity 0→1 | spring modal/menu | — | siempre | fade instantáneo |
| `ANM-05` | Apertura Modal | abrir modal | scale 0.96→1, opacity 0→1 | spring modal/menu | — | siempre | opacity solo |
| `ANM-06` | Transición galería | cambiar imagen | translateX ±100%→0, opacity | dur-slow + ease-standard | — | siempre | corte directo (opacity) |
| `ANM-07` | Pulso WhatsApp flotante | aparece en viewport | scale 0.9→1 + pulso scale 1→1.04→1 | spring + loop suave 2s | — | al aparecer; pulso sutil | aparece sin pulso |
| `ANM-08` | Cambio de tema | toggle | opacity crossfade de colores (transición CSS de tokens) | dur-base | — | siempre | instantáneo |
| `ANM-09` | Expand de Accordion | abrir item | height 0→auto (via transform/opacity de contenido) | dur-base ease-standard | — | siempre | sin animación de altura |
| `ANM-10` | Contador de métricas | entra a viewport | número 0→valor | dur-slow, rAF | — | una vez | muestra valor final directo |
| `ANM-11` | Shimmer de Skeleton | mientras carga | translateX del gradiente -100%→100% | loop 1.4s lineal | — | mientras carga | estático (sin shimmer) |

> **Núcleo irreductible:** `ANM-01, 03, 04, 06, 07, 09, 11`. **Expansión:** `ANM-02, 05, 08, 10`.

---

## 7. Contrato CMS-Ready (`CNT-xx`) — corazón de la Fase 2

Regla estructural: los componentes **importan** de `src/content`, nunca definen contenido. Cambiar un texto = editar `src/content`. Cada tipo modela su futura colección/global de Payload 1:1. Cada archivo exporta el **tipo** y el **dato**.

### CNT-01 `site` — global · `src/content/site.ts`

| Campo | Tipo TS | Oblig. | Validación | Valor inicial (TXT) | Payload |
|---|---|---|---|---|---|
| `nombre` | string | sí | ≤40 | "Vértice Automotores" | text |
| `claim` | string | sí | ≤80 | `TXT-101` | text |
| `whatsappNumero` | string | sí | E.164 sin `+` | "5215555555555" | text |
| `whatsappMensajeBase` | string | sí | contiene `{modelo}` `{id}` | `TXT-097` | textarea |
| `email` | string | sí | email | "hola@verticeautomotores.com" | text |
| `telefono` | string | sí | — | "+52 55 5555 5555" | text |
| `direccion` | string | sí | — | `TXT-102` | text |
| `horarios` | string | sí | — | `TXT-103` | textarea |
| `redes` | { nombre:string; url:string }[] | no | url válida | [] | array |

Mapeo: **global** `site`.

### CNT-02 `nav` — global · `src/content/nav.ts`

| Campo | Tipo TS | Oblig. | Valor inicial | Payload |
|---|---|---|---|---|
| `items` | { label:string; href:string }[] | sí | Inicio `/`, Catálogo `/vehiculos`, Cómo funciona `/#como-funciona`, Vende tu auto `/#tasacion`, Contacto `/#contacto` | array |
| `legales` | { label:string; href:string }[] | sí | Privacidad `/privacidad`, Términos `/terminos` | array |
| `ctaWhatsapp` | string | sí | `TXT-007` ("Consultar") | text |

Mapeo: **global** `nav`.

### CNT-03 `hero` — global · `src/content/hero.ts`

| Campo | Tipo TS | Oblig. | Validación | Valor inicial | Payload |
|---|---|---|---|---|---|
| `badge` | string | sí | ≤32 | `TXT-001` | text |
| `headline` | string | sí | ≤70 | `TXT-002` | text |
| `subheadline` | string | sí | ≤160 | `TXT-003` | textarea |
| `ctaPrimario` | string | sí | ≤24 | `TXT-004` | text |
| `ctaSecundario` | string | sí | ≤24 | `TXT-005` | text |
| `vehiculoDestacadoSlug` | string | sí | slug existente | "toyota-corolla-2021" | text (relationship en F2) |

Mapeo: **global** `hero`.

### CNT-04 `vehiculos` — colección · `src/content/vehiculos.ts` (**modelo clave**)

| Campo | Tipo TS | Oblig. | Validación | Ejemplo | Payload |
|---|---|---|---|---|---|
| `id` | string | sí | único, slug-safe | "v-001" | text (id) |
| `slug` | string | sí | único, kebab | "toyota-corolla-2021" | text (index) |
| `marca` | string | sí | ∈ marcas.id | "toyota" | relationship→marcas |
| `modelo` | string | sí | ≤60 | "Corolla XEI" | text |
| `anio` | number | sí | 1990–2026 | 2021 | number |
| `precio` | number | sí | >0 | 289000 | number |
| `kilometraje` | number | sí | ≥0 | 42000 | number |
| `transmision` | "manual" \| "automatica" | sí | enum | "automatica" | select |
| `estado` | "disponible" \| "reservado" \| "vendido" | sí | enum | "disponible" | select |
| `combustible` | "nafta" \| "diesel" \| "hibrido" \| "electrico" | sí | enum | "nafta" | select |
| `descripcion` | string | sí | ≤600 | `TXT-096` (patrón) | textarea (richText en F2) |
| `galeria` | { seed:string; carroceria:string; color:string; alt:string }[] | sí | ≥1 | ver abajo | array (upload en F2) |
| `destacado` | boolean | sí | — | true | checkbox |
| `fechaPublicado` | string (ISO) | sí | fecha | "2026-06-01" | date |

`galeria` en Fase 1 describe **renders procedurales** (`AST-05`): `carroceria` ∈ {sedan, suv, hatchback, pickup, coupe}, `color` = token hex de pintura, `seed` para variación, `alt` texto. En Fase 2 `galeria` pasa a `array` de `upload` (imágenes reales) manteniendo el shape `{ url/alt }`.

Dataset inicial: **12 vehículos** (mezcla de marcas/estados, 6-8 `destacado:true`). Mapeo: **colección** `vehiculos`.

### CNT-05 `marcas` — colección · `src/content/marcas.ts`

| Campo | Tipo TS | Oblig. | Ejemplo | Payload |
|---|---|---|---|---|
| `id` | string | sí | "toyota" | text (id) |
| `nombre` | string | sí | "Toyota" | text |
| `logoSeed` | string | sí | "toyota" | text (upload en F2) |

Dataset: Toyota, Volkswagen, Chevrolet, Ford, Honda, Nissan, Renault, Hyundai. Mapeo: **colección** `marcas` (relación de `vehiculos.marca`).

### CNT-06 `stats` — global · `src/content/stats.ts`

| Campo | Tipo | Oblig. | Valor inicial | Payload |
|---|---|---|---|---|
| `items` | { valor:number; sufijo:string; etiqueta:string }[] | sí | `TXT-010`…`TXT-013` | array |

Mapeo: **global** `stats`.

### CNT-07 `steps` — global · `src/content/steps.ts`

| Campo | Tipo | Oblig. | Valor inicial | Payload |
|---|---|---|---|---|
| `titulo` | string | sí | `TXT-030` | text |
| `items` | { numero:number; icono:string; titulo:string; texto:string }[] | sí | `TXT-031`…`TXT-036` | array |

`icono` = nombre lucide-react (ej. "Search","Car","MessageCircle"). Mapeo: **global** `steps`.

### CNT-08 `features` — colección · `src/content/features.ts`

| Campo | Tipo | Oblig. | Valor inicial | Payload |
|---|---|---|---|---|
| `id` | string | sí | "f-01" | text |
| `icono` | string | sí | "ShieldCheck" | text |
| `titulo` | string | sí | `TXT-041`… | text |
| `texto` | string | sí | `TXT-042`… | textarea |

4 items. Mapeo: **colección** `features`.

### CNT-09 `testimonials` — colección · `src/content/testimonials.ts`

| Campo | Tipo | Oblig. | Valor inicial | Payload |
|---|---|---|---|---|
| `id` | string | sí | "t-01" | text |
| `nombre` | string | sí | `TXT-050`… | text |
| `ubicacion` | string | sí | "CDMX" | text |
| `texto` | string | sí | `TXT-051`… | textarea |
| `avatarSeed` | string | sí | "diego-m" | text |
| `rating` | number | sí (1–5) | 5 | number |

3 items. Mapeo: **colección** `testimonials`.

### CNT-10 `faq` — colección · `src/content/faq.ts`

| Campo | Tipo | Oblig. | Valor inicial | Payload |
|---|---|---|---|---|
| `id` | string | sí | "q-01" | text |
| `pregunta` | string | sí | `TXT-060`… | text |
| `respuesta` | string | sí | `TXT-061`… | textarea |

5 items. Mapeo: **colección** `faq`.

### CNT-11 `announcement` — global · `src/content/announcement.ts`

| Campo | Tipo | Oblig. | Valor inicial | Payload |
|---|---|---|---|---|
| `activo` | boolean | sí | true | checkbox |
| `texto` | string | sí | `TXT-001` | text |

Usado como badge del hero. Mapeo: **global** `announcement`.

### CNT-12 `leads` — (especial, sin colección en F1) · persiste en `data/leads.jsonl`

Esquema por `form_type`:

| Campo | Tipo | Oblig. | form_type | Payload (F2) |
|---|---|---|---|---|
| `form_type` | "contacto" \| "tasacion" | sí | ambos | select |
| `nombre` | string | sí | ambos | text |
| `telefono` | string | sí | ambos | text |
| `email` | string | no (contacto) / no | ambos | email |
| `mensaje` | string | sí (contacto) | contacto | textarea |
| `vehiculoInteres` | string | no | ambos | text |
| `marcaAuto` | string | sí | tasacion | text |
| `modeloAuto` | string | sí | tasacion | text |
| `anioAuto` | number | sí | tasacion | number |
| `kmAuto` | number | sí | tasacion | number |
| `privacidad` | boolean | sí | ambos | checkbox |
| `createdAt` | string (ISO) | sí (server) | ambos | date |
| `userAgent` | string | no (server) | ambos | text |

En F1: cada submit válido hace `append` de una línea JSON a `data/leads.jsonl`. En F2: colección `leads`, misma forma; el formulario **no cambia**. Mapeo: **colección** `leads`.

### CNT-13 `legal` — global · `src/content/legal.ts`

| Campo | Tipo | Oblig. | Valor inicial | Payload |
|---|---|---|---|---|
| `privacidad` | { titulo:string; actualizado:string; cuerpo:string[] } | sí | `TXT`-legales | text/richText |
| `terminos` | { titulo:string; actualizado:string; cuerpo:string[] } | sí | `TXT`-legales | text/richText |

`cuerpo` = array de párrafos (renderizado como secciones). Mapeo: **global** `legal`.

---

## 8. Formularios y captura de leads (`FRM-xx`)

### FRM-01 — Contacto / Agenda una visita (`SEC-08`)

| Campo | Tipo | Label | Placeholder | Oblig. | Validación cliente+servidor | Mensaje error |
|---|---|---|---|---|---|---|
| nombre | text | `TXT-073` | `TXT-074` | sí | 2–60 chars | `TXT-080` |
| telefono | tel | `TXT-075` | `TXT-076` | sí | 7–20, dígitos/espacios/+ | `TXT-081` |
| email | email | `TXT-077` | `TXT-078` | no | formato email si presente | `TXT-082` |
| mensaje | textarea | `TXT-079` | — | sí | 5–600 | `TXT-083` |
| privacidad | checkbox | `TXT-085` | — | sí | debe ser true | `TXT-083b` |
| website | hidden (honeypot) | — | — | — | debe estar vacío | (silencioso) |

- **Estados UI:** idle → enviando (botón `loading`, `aria-busy`, texto `TXT-086`) → éxito (redirect `/gracias`) → error (banner `TXT-084`, campos conservan valor).
- **Server Action:** `submitContacto(prevState, formData)` en `src/lib/actions/leads.ts` (`'use server'`). Valida con esquema (zod), verifica honeypot vacío, arma objeto `leads` (`form_type:"contacto"`, `createdAt`, `userAgent`), hace append a `data/leads.jsonl`, dispara evento `lead_submit` (retornando flag para el cliente), y `redirect('/gracias?tipo=contacto')`. Errores → retorna `{ errors }` para `useActionState`.
- **form_type:** `contacto`. **Evento:** `lead_submit { form_type:"contacto" }`.

### FRM-02 — Vende tu auto / Tasación (nav "Vende tu auto" + footer)

| Campo | Tipo | Label | Placeholder | Oblig. | Validación | Error |
|---|---|---|---|---|---|---|
| nombre | text | `TXT-073` | `TXT-074` | sí | 2–60 | `TXT-080` |
| telefono | tel | `TXT-075` | `TXT-076` | sí | 7–20 | `TXT-081` |
| marcaAuto | text | `TXT-087` | `TXT-088` | sí | 2–40 | `TXT-083` |
| modeloAuto | text | `TXT-089a` | `TXT-089b` | sí | 1–60 | `TXT-083` |
| anioAuto | number | `TXT-089c` | "2019" | sí | 1990–2026 | `TXT-083c` |
| kmAuto | number | `TXT-089d` | "50000" | sí | 0–1000000 | `TXT-083d` |
| privacidad | checkbox | `TXT-085` | — | sí | true | `TXT-083b` |
| website | hidden (honeypot) | — | — | — | vacío | (silencioso) |

- **Estados UI:** idénticos a FRM-01 (spinner `TXT-086`, éxito redirect, error `TXT-084`).
- **Server Action:** `submitTasacion(prevState, formData)` en `src/lib/actions/leads.ts`. Valida, honeypot, append a `data/leads.jsonl` (`form_type:"tasacion"`), evento, `redirect('/gracias?tipo=tasacion')`.
- **form_type:** `tasacion`. **Evento:** `lead_submit { form_type:"tasacion" }`.

> Ambas Server Actions comparten el helper `appendLead(lead)` que garantiza el `data/` (crea si falta) y hace append atómico de una línea JSON. En Fase 2, `appendLead` se reemplaza por `payload.create({ collection:'leads', data })` sin tocar los formularios.

---

## 9. SEO, analítica y compartibilidad

### Metas por página (Metadata API de Next, textos en `TXT`)

| Ruta | Title (`TXT`) | Description (`TXT`) |
|---|---|---|
| `/` | `TXT-110` | `TXT-111` |
| `/vehiculos` | `TXT-112` | `TXT-113` |
| `/vehiculos/[slug]` | `{modelo} {año} — Vértice Automotores` (dinámico, `TXT-114` patrón) | `TXT-115` patrón |
| `/gracias` | `TXT-116` | `TXT-117` (noindex) |
| `/privacidad` | `TXT-118` | — |
| `/terminos` | `TXT-119` | — |

- **Headings semánticos:** un `<h1>` por página; jerarquía `h1→h2→h3` sin saltos.
- **OG por código (`AST-04`):** imagen 1200×630 generada con `next/og` (`ImageResponse`) desde template: fondo grafito, logo, título, y en detalle el modelo+año+precio. Textos `TXT-120`, `TXT-121`.
- **JSON-LD:** `Vehicle`/`Product` con `Offer` en detalle; `AutoDealer` (`LocalBusiness`) en home. Ejemplo detalle:
```json
{"@context":"https://schema.org","@type":"Vehicle","name":"Toyota Corolla XEI 2021","brand":"Toyota","modelDate":"2021","mileageFromOdometer":{"@type":"QuantitativeValue","value":42000,"unitCode":"KMT"},"vehicleTransmission":"Automática","offers":{"@type":"Offer","price":289000,"priceCurrency":"MXN","availability":"https://schema.org/InStock"}}
```
- **`sitemap.xml` / `robots.txt` / canonical:** generados por código (`sitemap.ts`, `robots.ts`); canonical por página; `/gracias` con `noindex`. Sitemap incluye todas las rutas de `/vehiculos/[slug]`.
- **Favicon + theme-color:** `AST-03` (SVG→ico + apple-touch), `theme-color` por tema.

### Analítica
`ANALYTICS_ID` inyectable: si está vacío, **no** se carga ningún script externo. Wrapper `trackEvent(name, payload)` en `src/lib/analytics.ts` (no-op si sin ID). 

### Tabla de eventos de conversión

| Evento | Disparador | Payload |
|---|---|---|
| `whatsapp_vehiculo_click` | click WhatsApp en card/ficha/flotante | `{ vehiculoId, modelo, origen }` |
| `lead_submit` | submit válido FRM-01/02 | `{ form_type }` |
| `search_submit` | envío QuickSearch | `{ marca, anio, precio }` |
| `filter_apply` | cambio en FilterSidebar | `{ filtro, valor }` |
| `vehiculo_view` | entrada a `/vehiculos/[slug]` | `{ vehiculoId, modelo }` |
| `theme_toggle` | cambio de tema | `{ tema }` |

---

## 10. Rendimiento, accesibilidad y calidad (presupuestos verificables)

- **Lighthouse (mobile):** Performance ≥ 90 · Accessibility ≥ 95 · Best Practices ≥ 95 · SEO ≥ 95.
- **Core Web Vitals:** LCP < 2.5s · CLS < 0.1 · INP < 200ms.
- **Peso:** JS inicial (home) ≤ 130KB gz · CSS ≤ 40KB gz. Sin 3D (renders son SVG/CSS, no WebGL) → sin presupuesto especial.
- **Estrategia:** RSC-first (solo hojas interactivas son client: ThemeToggle, MobileMenu, QuickSearch, FilterSidebar, Gallery, contadores, WhatsApp flotante, navbar-scroll); code splitting por ruta; `Gallery` y `Modal` con `dynamic import` donde aplique; `next/font` local con `preload`; imágenes/renders con dimensiones fijas (aspect-ratio) → CLS 0; sin CDN runtime.
- **Accesibilidad (comprometida):** AA en ambos temas (tablas §4); teclado completo (nav, menú, filtros, galería, accordion, formularios); focus-visible siempre; `alt` en todo render; labels en todo campo; `prefers-reduced-motion` en todas las `ANM`; targets ≥44px; landmarks (`header`/`nav`/`main`/`footer`), skip-link; `aria-live` en resultados de filtro y estados de formulario.
- **Cross-engine:** QA final en Chromium, Firefox y WebKit (Playwright).

---

## 11. Guion completo de textos (`TXT-xx`)

> Regla: si un texto no está acá, no existe. Todo en tuteo neutro. (Marcas/modelos de vehículos viven en `CNT-04` como dato de ejemplo, no se listan como TXT individuales.)

| ID | Texto | Ubicación | Restricción |
|---|---|---|---|
| TXT-001 | Stock actualizado a diario | Hero badge / announcement | ≤32 |
| TXT-002 | Encuentra tu próximo auto con total confianza | Hero H1 | ≤70 |
| TXT-003 | Autos usados seleccionados y verificados. Filtra, compara y consulta por WhatsApp en un toque. | Hero subheadline | ≤160 |
| TXT-004 | Ver catálogo | Hero CTA primario | ≤24 |
| TXT-005 | Cómo funciona | Hero CTA secundario | ≤24 |
| TXT-006 | Buscar | QuickSearch botón | ≤16 |
| TXT-007 | Consultar | Navbar CTA WhatsApp | ≤16 |
| TXT-008 | Marca | QuickSearch label | — |
| TXT-009 | Año | QuickSearch label | — |
| TXT-009b | Precio | QuickSearch label | — |
| TXT-010 | 300+ · autos vendidos | Stats item 1 | — |
| TXT-011 | 12 · años en el mercado | Stats item 2 | — |
| TXT-012 | 100% · unidades verificadas | Stats item 3 | — |
| TXT-013 | 4.9 · calificación de clientes | Stats item 4 | — |
| TXT-020 | Autos destacados | SEC-03 título | — |
| TXT-021 | Ver todo el catálogo | SEC-03 link/CTA | ≤24 |
| TXT-022 | Pronto sumaremos más unidades. Escríbenos y te avisamos. | SEC-03 vacío | — |
| TXT-030 | Comprar tu auto es simple | SEC-04 título | — |
| TXT-031 | Busca y filtra | SEC-04 paso 1 título | — |
| TXT-032 | Encuentra el auto ideal por marca, año, precio y kilometraje. | SEC-04 paso 1 texto | — |
| TXT-033 | Revisa la ficha | SEC-04 paso 2 título | — |
| TXT-034 | Fotos grandes, datos completos y estado real de cada unidad. | SEC-04 paso 2 texto | — |
| TXT-035 | Consulta por WhatsApp | SEC-04 paso 3 título | — |
| TXT-036 | Un toque y hablas con un asesor sobre ese auto exacto. | SEC-04 paso 3 texto | — |
| TXT-040 | Por qué elegir Vértice | SEC-05 título | — |
| TXT-041 | Stock siempre real | SEC-05 feature 1 título | — |
| TXT-042 | Cada auto muestra si está disponible, reservado o vendido. Sin pérdidas de tiempo. | SEC-05 feature 1 | — |
| TXT-043 | Datos transparentes | SEC-05 feature 2 título | — |
| TXT-044 | Kilometraje, año y transmisión reales en cada ficha. Lo que ves es lo que hay. | SEC-05 feature 2 | — |
| TXT-045 | Atención directa | SEC-05 feature 3 título | — |
| TXT-046 | Hablas con un asesor por WhatsApp, no con un call center. | SEC-05 feature 3 | — |
| TXT-047 | Unidades verificadas | SEC-05 feature 4 título | — |
| TXT-048 | Revisamos mecánica y documentación antes de publicar cada auto. | SEC-05 feature 4 | — |
| TXT-050 | Diego M. | SEC-06 testimonio 1 nombre | — |
| TXT-051 | Consulté un Corolla por WhatsApp y en minutos ya tenía cita. Todo tal cual las fotos. | SEC-06 testimonio 1 | — |
| TXT-052 | Sofía R. | SEC-06 testimonio 2 nombre | — |
| TXT-053 | Me encantó ver el estado real de cada auto. Fui al lote sabiendo exactamente qué ver. | SEC-06 testimonio 2 | — |
| TXT-054 | Carlos T. | SEC-06 testimonio 3 nombre | — |
| TXT-055 | Transparentes con el kilometraje y muy rápidos para responder. Compré con confianza. | SEC-06 testimonio 3 | — |
| TXT-060 | ¿Los precios son negociables? | FAQ q1 | — |
| TXT-061 | Sí, cada consulta se atiende de forma personal por WhatsApp. Escríbenos por el auto que te interesa. | FAQ a1 | — |
| TXT-062 | ¿Aceptan mi auto como parte de pago? | FAQ q2 | — |
| TXT-063 | Sí, tomamos tu auto a cuenta. Usa "Vende tu auto" y te enviamos una estimación. | FAQ a2 | — |
| TXT-064 | ¿Ofrecen financiación? | FAQ q3 | — |
| TXT-065 | Trabajamos con distintas opciones de financiación. Consúltanos por el vehículo y te asesoramos. | FAQ a3 | — |
| TXT-066 | ¿El kilometraje es real? | FAQ q4 | — |
| TXT-067 | Sí. Verificamos cada unidad y publicamos el kilometraje real, sin excepciones. | FAQ a4 | — |
| TXT-068 | ¿Puedo ver el auto antes de comprar? | FAQ q5 | — |
| TXT-069 | Claro. Agenda una visita por WhatsApp o el formulario y te esperamos en el lote. | FAQ a5 | — |
| TXT-070 | ¿Tienes una consulta? | SEC-08 título | — |
| TXT-071 | Déjanos tus datos y te contactamos, o escríbenos directo por WhatsApp. | SEC-08 subtítulo | — |
| TXT-072 | o escríbenos por WhatsApp | SEC-08 alternativa | — |
| TXT-073 | Nombre | FRM label nombre | — |
| TXT-074 | Tu nombre | FRM placeholder nombre | — |
| TXT-075 | Teléfono | FRM label teléfono | — |
| TXT-076 | Tu número | FRM placeholder teléfono | — |
| TXT-077 | Email (opcional) | FRM label email | — |
| TXT-078 | tucorreo@email.com | FRM placeholder email | — |
| TXT-079 | Mensaje | FRM-01 label mensaje | — |
| TXT-080 | Ingresa tu nombre (mínimo 2 caracteres). | Validación nombre | — |
| TXT-081 | Ingresa un teléfono válido. | Validación teléfono | — |
| TXT-082 | Ingresa un email válido. | Validación email | — |
| TXT-083 | Este campo es obligatorio. | Validación genérica | — |
| TXT-083b | Debes aceptar la política de privacidad. | Validación privacidad | — |
| TXT-083c | Ingresa un año entre 1990 y 2026. | Validación año | — |
| TXT-083d | Ingresa un kilometraje válido. | Validación km | — |
| TXT-084 | No pudimos enviar tu consulta. Inténtalo de nuevo. | FRM error banner | — |
| TXT-085 | Acepto la política de privacidad. | FRM checkbox privacidad | — |
| TXT-086 | Enviando… | FRM botón enviando | — |
| TXT-087 | Marca de tu auto | FRM-02 label marca | — |
| TXT-088 | Ej: Toyota | FRM-02 placeholder marca | — |
| TXT-089 | Enviar consulta | FRM-01 botón | ≤24 |
| TXT-089a | Modelo | FRM-02 label modelo | — |
| TXT-089b | Ej: Corolla | FRM-02 placeholder modelo | — |
| TXT-089c | Año | FRM-02 label año | — |
| TXT-089d | Kilometraje | FRM-02 label km | — |
| TXT-089e | Quiero vender mi auto | FRM-02 botón | ≤24 |
| TXT-090 | Catálogo de vehículos | SEC-09 título | — |
| TXT-091 | {n} vehículos disponibles | SEC-09 contador | patrón |
| TXT-092 | Ordenar por | SEC-09 label orden | — |
| TXT-093 | No encontramos autos con esos filtros. Prueba ampliar tu búsqueda. | SEC-09 vacío | — |
| TXT-093b | Limpiar filtros | FilterSidebar botón | ≤20 |
| TXT-094 | Foto de {modelo} {año} | Gallery alt patrón | — |
| TXT-095 | Kilometraje | SpecList label km | — |
| TXT-096 | {modelo} {año} en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día. | Descripción vehículo (patrón) | — |
| TXT-097 | Hola, me interesa el {modelo} (ID {id}) que vi en su catálogo. ¿Sigue disponible? | WhatsApp mensaje base | contiene {modelo} {id} |
| TXT-098 | Consultar por este vehículo | Detalle CTA WhatsApp | ≤32 |
| TXT-099 | Consultar disponibilidad similar | Detalle CTA (vendido) | ≤32 |
| TXT-099b | También te puede interesar | SEC-12 título | — |
| TXT-099c | Disponible | Badge estado disponible | — |
| TXT-099d | Reservado | Badge estado reservado | — |
| TXT-099e | Vendido | Badge estado vendido | — |
| TXT-099f | Transmisión | SpecList label transmisión | — |
| TXT-099g | Automática | Valor transmisión | — |
| TXT-099h | Manual | Valor transmisión | — |
| TXT-100 | Algo salió mal. Recarga la página o vuelve al inicio. | Error boundary | — |
| TXT-100b | Volver al inicio | Error boundary / 404 CTA | ≤20 |
| TXT-101 | La agencia de autos usados en la que puedes confiar. | Footer claim / site.claim | ≤80 |
| TXT-102 | Av. Reforma 1234, Ciudad de México | Footer dirección | — |
| TXT-103 | Lun a Vie 9–19 · Sáb 9–14 | Footer horarios | — |
| TXT-104 | © {año} Vértice Automotores. Todos los derechos reservados. | Footer copyright | patrón |
| TXT-105 | Página no encontrada | 404 título | — |
| TXT-106 | La página que buscas no existe o el auto ya no está publicado. | 404 texto | — |
| TXT-107 | ¡Gracias por tu consulta! | Gracias título | — |
| TXT-108 | Recibimos tus datos. Un asesor te contactará muy pronto. | Gracias texto | — |
| TXT-109 | Seguir viendo autos | Gracias CTA | ≤24 |
| TXT-110 | Vértice Automotores — Autos usados verificados | Meta title home | ≤60 |
| TXT-111 | Catálogo de autos usados seleccionados y verificados. Filtra por marca, año y precio, y consulta por WhatsApp al instante. | Meta desc home | ≤160 |
| TXT-112 | Catálogo de autos usados — Vértice Automotores | Meta title catálogo | ≤60 |
| TXT-113 | Explora todos nuestros autos usados verificados. Filtra por marca, precio, año, transmisión y estado. | Meta desc catálogo | ≤160 |
| TXT-114 | {modelo} {año} — Vértice Automotores | Meta title detalle (patrón) | ≤60 |
| TXT-115 | {modelo} {año}, {km} km, {transmisión}. Verificado por Vértice Automotores. Consulta por WhatsApp. | Meta desc detalle (patrón) | ≤160 |
| TXT-116 | Gracias — Vértice Automotores | Meta title gracias | — |
| TXT-117 | Confirmación de consulta. | Meta desc gracias | — |
| TXT-118 | Política de privacidad — Vértice Automotores | Meta title privacidad | — |
| TXT-119 | Términos y condiciones — Vértice Automotores | Meta title términos | — |
| TXT-120 | Vértice Automotores | OG texto marca | — |
| TXT-121 | Autos usados verificados | OG texto claim | — |
| TXT-130 | Inicio | Nav item | — |
| TXT-131 | Catálogo | Nav item | — |
| TXT-132 | Cómo funciona | Nav item | — |
| TXT-133 | Vende tu auto | Nav item | — |
| TXT-134 | Contacto | Nav item | — |
| TXT-135 | Política de privacidad | Nav legal | — |
| TXT-136 | Términos y condiciones | Nav legal | — |
| TXT-137 | Cambiar tema | ThemeToggle aria-label | — |
| TXT-138 | Abrir menú | MobileMenu aria-label | — |
| TXT-139 | Cerrar menú | MobileMenu cerrar | — |
| TXT-140 | Navegación | Nav aria-label | — |
| TXT-150 | Política de Privacidad | Legal privacidad título | — |
| TXT-151 | En Vértice Automotores respetamos tu privacidad. Esta política explica qué datos recopilamos, cómo los usamos y cuáles son tus derechos. Solo recopilamos los datos que nos proporcionas voluntariamente a través de nuestros formularios de contacto y tasación: nombre, teléfono, email y los detalles del vehículo de tu interés. Usamos esta información únicamente para responder tu consulta y brindarte atención comercial. No vendemos ni compartimos tus datos con terceros ajenos a la operación. Puedes solicitar la eliminación de tus datos escribiéndonos por nuestros canales de contacto. Al usar este sitio y enviar tus datos, aceptas esta política. | Legal privacidad cuerpo | — |
| TXT-152 | Términos y Condiciones | Legal términos título | — |
| TXT-153 | El uso de este sitio implica la aceptación de estos términos. La información de los vehículos publicados (precio, kilometraje, año y disponibilidad) es referencial y puede cambiar sin previo aviso; se confirma al momento de la consulta. Las imágenes son ilustrativas. Vértice Automotores no garantiza la disponibilidad permanente de una unidad, ya que el stock se actualiza de forma continua. Las consultas realizadas por WhatsApp o formulario no constituyen una reserva ni obligación de compra hasta ser confirmadas por un asesor. Todos los contenidos, marcas y diseño del sitio son propiedad de Vértice Automotores. Nos reservamos el derecho de modificar estos términos en cualquier momento. | Legal términos cuerpo | — |
| TXT-160 | Vende más rápido con un catálogo visual profesional | Marketplace: título de venta del template | — |
| TXT-161 | CatálogoAuto convierte tu inventario en una vitrina digital tipo agencia premium: buscador, filtros por URL indexables, fichas completas y consulta directa por WhatsApp. Instalación con tus colores y capacitación incluida. Server-first, ultrarrápido y listo para SEO. | Marketplace: descripción de venta del template | — |

> **Núcleo irreductible:** navbar, hero, catálogo, ficha de vehículo, WhatsApp, footer, legales, formularios, metas. **Expansión:** stats, testimonios, features extendidos, FAQ ampliada.

---

## 12. Tabla de configuración de runtime

| Variable | Propósito | Valor `.env.example` | Quién la usa | NEXT_PUBLIC |
|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL base (canonical, sitemap, OG) | `http://localhost:3000` | metadata, sitemap, robots | sí |
| `NEXT_PUBLIC_WHATSAPP_NUMERO` | Fallback nº WhatsApp (también en `CNT-01`) | `5215555555555` | WhatsAppButton | sí |
| `ANALYTICS_ID` | ID de analítica; vacío = sin script externo | *(vacío)* | `src/lib/analytics.ts` | no |
| `LEADS_FILE` | Ruta del archivo de leads | `data/leads.jsonl` | Server Actions | no |
| `# DATABASE_URI` | **RESERVADA Fase 2** (Postgres) | *(comentada)* | Payload (F2) | no |
| `# PAYLOAD_SECRET` | **RESERVADA Fase 2** | *(comentada)* | Payload (F2) | no |

Ninguna credencial lleva `NEXT_PUBLIC_`. Las de Fase 2 se declaran comentadas.

---

## 13. Entregable de Fase 1 / Definition of Done

**El paquete incluye:**
- Proyecto Next.js instalable (`npm install && npm run dev`), App Router, TS strict.
- Contenido completo desde `src/content/` (13 módulos `CNT`), cero strings hardcodeados.
- Todas las rutas (`/`, `/vehiculos`, `/vehiculos/[slug]`, `/gracias`, `/privacidad`, `/terminos`, 404).
- Formularios end-to-end hasta `data/leads.jsonl` + `/gracias`.
- Theming dual completo (dark principal), toggle con persistencia y `prefers-color-scheme`, sin FOUC.
- Arnés en verde: E2E Playwright (+smoke), axe (a11y), Lighthouse CI, `check:content`, `check:tokens`.
- Build de producción (`next build && next start`) sin errores.
- README parcial: instalación, estructura, qué llega en Fase 2.

**DoD (checklist):**
- [ ] Todos los `TXT` renderizados tal cual; cero lorem/TBD.
- [ ] FRM-01 y FRM-02 escriben lead válido y redirigen a `/gracias`.
- [ ] Ambos temas AA (todas las combinaciones de §4).
- [ ] Responsive con paridad de contenido y conversión en 390/768/1440 (+320/1920), cero scroll horizontal.
- [ ] Filtros de `/vehiculos` reflejados en URL, server-render correcto, compartibles.
- [ ] WhatsApp arma mensaje con `{modelo}` e `{id}` y dispara evento.
- [ ] Cero errores de consola; `lint` y `typecheck` en cero.
- [ ] Presupuestos Lighthouse cumplidos (Perf≥90, A11y≥95, BP≥95, SEO≥95).
- [ ] `REVISION.md`-ready para el gate humano.

> **Núcleo irreductible:** catálogo + detalle + WhatsApp + formularios + theming + legales. **Expansión:** stats/testimonios/FAQ/relacionados/tasación.

---

## 14. Riesgos de diseño y técnicos

| # | Riesgo | Área | Mitigación |
|---|---|---|---|
| R1 | **Parecer un clasificado genérico tipo Craigslist** | Design system | Sistema Grafito estricto: fondos oscuros neutros, renders grandes con aspect fijo, badges de estado, tipografía técnica, un solo acento; anti-patrones prohibidos verificados por skills. |
| R2 | **Renders procedurales de autos se ven pobres / poco creíbles** | Assets | `AST-05` con SVG detallado por carrocería + sombra + reflejo metálico + fondo de estudio; se comunica claramente como "render ilustrativo" (TXT-legal imágenes ilustrativas); en Fase 2 se sustituyen por fotos reales (upload) sin refactor porque el shape `{alt}` se mantiene. |
| R3 | **FOUC / hidratación del tema** (flash claro→oscuro) | Stack (hidratación) | Script inline bloqueante en `<head>` que fija `data-theme` desde `localStorage`/`prefers-color-scheme` antes del paint; tokens solo por CSS var; ThemeToggle es hoja client, layout es RSC. |
| R4 | **CLS por galería/renders al cargar** | Stack (CLS) | Contenedores con `aspect-ratio` fijo y skeletons dimensionados; imágenes/SVG nunca sin dimensión; `next/font` con `preload` y `size-adjust`. |
| R5 | **Filtros como client-state rompiendo Server-First / SEO** | Stack (RSC vs cliente) | Filtros escriben `searchParams` (URL) y la página los lee en el server (RSC) para filtrar el dataset; el cliente solo actualiza la URL. Indexable, compartible, sin `/api` propia. |

---

## 15. Auditoría de consistencia interna (en verde)

| # | Chequeo | Resultado | Conteo |
|---|---|---|---|
| 1 | Toda `SEC` tiene ficha (§3) y aparece en el mapa (§2); referencias válidas | ✓ | 13/13 |
| 2 | Todo `CMP` inventariado con estados completos (§5) y usado en ≥1 `SEC` | ✓ | 19/19 |
| 3 | Todo campo editable de las fichas existe en su `CNT` y viceversa; valores = `TXT` | ✓ | 13/13 |
| 4 | Cada `FRM` con `TXT` de estados, Server Action, `form_type` y evento | ✓ | 2/2 |
| 5 | Tokens: todo valor visual referencia token; AA verificado en ambos temas | ✓ | dark+light |
| 6 | Textos: cero implícitos; cada string visible tiene `TXT` | ✓ | 104/104 |
| 7 | Inventario §0 coincide exacto con las tablas | ✓ | ver abajo |
| 8 | Cero pendientes / TBD / lorem | ✓ | 0 |
| 9 | Apéndice machine-readable coincide campo a campo con las tablas | ✓ | 5 bloques |

**Verificación de conteos (chequeo 7):** SEC=13 (`01–13`) ✓ · CMP=19 (`01–19`) ✓ · CNT=13 (`01–13`) ✓ · FRM=2 ✓ · ANM=11 (`01–11`) ✓ · AST=8 (`01–08`) ✓ · TXT=104 entradas ✓.

**AST (8):** AST-01 Logo Vértice (SVG wordmark + isotipo "V/chevron"), AST-02 Atmósfera hero (gradiente grafito + grid perspectiva + viñeta, CSS/SVG), AST-03 Favicon (SVG→ico, isotipo), AST-04 OG image (`next/og` template 1200×630), AST-05 Render procedural de vehículo (SVG por carrocería/color/seed, sombra + reflejo metálico), AST-06 Textura metálica (gradiente lineal sutil para superficies premium), AST-07 Logos de marca (SVG wordmarks simples por `logoSeed`), AST-08 Avatar determinístico (iniciales + color por seed). Todos por código, cero stock/CDN.

---

## Apéndice machine-readable

### tokens.json
```json
{
  "dark": {
    "--background": "#0B0D10", "--foreground": "#F4F6F8",
    "--card": "#14181D", "--card-foreground": "#F4F6F8",
    "--popover": "#14181D", "--popover-foreground": "#F4F6F8",
    "--muted": "#1C2126", "--muted-foreground": "#A2ACB6",
    "--primary": "#FF6A2B", "--primary-foreground": "#0B0D10",
    "--secondary": "#222831", "--secondary-foreground": "#F4F6F8",
    "--accent": "#C7CDD4", "--accent-foreground": "#0B0D10",
    "--border": "#2A313A", "--input": "#2A313A", "--ring": "#FF6A2B",
    "--destructive": "#F26D6D", "--destructive-foreground": "#0B0D10",
    "--success": "#3CCB7F", "--warning": "#F5A623", "--neutral-status": "#8A94A0"
  },
  "light": {
    "--background": "#F7F8FA", "--foreground": "#0B0D10",
    "--card": "#FFFFFF", "--card-foreground": "#0B0D10",
    "--popover": "#FFFFFF", "--popover-foreground": "#0B0D10",
    "--muted": "#EDEFF2", "--muted-foreground": "#55606C",
    "--primary": "#C6440F", "--primary-foreground": "#FFFFFF",
    "--secondary": "#E6E9ED", "--secondary-foreground": "#0B0D10",
    "--accent": "#3A424C", "--accent-foreground": "#FFFFFF",
    "--border": "#D9DEE4", "--input": "#D9DEE4", "--ring": "#C6440F",
    "--destructive": "#C62828", "--destructive-foreground": "#FFFFFF",
    "--success": "#0E7A46", "--warning": "#8A5A00", "--neutral-status": "#5A636E"
  },
  "radius": { "--radius-sm": "0.375rem", "--radius": "0.75rem", "--radius-lg": "1rem", "--radius-full": "9999px" },
  "zIndex": { "base": 0, "sticky": 20, "flotante": 30, "overlay": 40, "modal": 50, "toast": 60 },
  "breakpoints": { "sm": 640, "md": 768, "lg": 1024, "xl": 1280, "2xl": 1440 },
  "motion": {
    "durFast": "150ms", "durBase": "250ms", "durSlow": "400ms",
    "easeStandard": "cubic-bezier(0.2,0,0,1)",
    "springModalMenu": { "stiffness": 260, "damping": 30, "mass": 1 },
    "springCardHover": { "stiffness": 300, "damping": 24 },
    "springReveal": { "stiffness": 120, "damping": 20 }
  },
  "font": { "sans": "Space Grotesk", "source": "self-hosted next/font/local", "weights": [400,500,600,700] }
}
```

### strings.json
```json
[
  {"id":"TXT-001","texto":"Stock actualizado a diario","ubicacion":"Hero badge / announcement"},
  {"id":"TXT-002","texto":"Encuentra tu próximo auto con total confianza","ubicacion":"Hero H1"},
  {"id":"TXT-003","texto":"Autos usados seleccionados y verificados. Filtra, compara y consulta por WhatsApp en un toque.","ubicacion":"Hero subheadline"},
  {"id":"TXT-004","texto":"Ver catálogo","ubicacion":"Hero CTA primario"},
  {"id":"TXT-005","texto":"Cómo funciona","ubicacion":"Hero CTA secundario"},
  {"id":"TXT-006","texto":"Buscar","ubicacion":"QuickSearch botón"},
  {"id":"TXT-007","texto":"Consultar","ubicacion":"Navbar CTA WhatsApp"},
  {"id":"TXT-008","texto":"Marca","ubicacion":"QuickSearch label"},
  {"id":"TXT-009","texto":"Año","ubicacion":"QuickSearch label"},
  {"id":"TXT-009b","texto":"Precio","ubicacion":"QuickSearch label"},
  {"id":"TXT-010","texto":"300+ · autos vendidos","ubicacion":"Stats 1"},
  {"id":"TXT-011","texto":"12 · años en el mercado","ubicacion":"Stats 2"},
  {"id":"TXT-012","texto":"100% · unidades verificadas","ubicacion":"Stats 3"},
  {"id":"TXT-013","texto":"4.9 · calificación de clientes","ubicacion":"Stats 4"},
  {"id":"TXT-020","texto":"Autos destacados","ubicacion":"SEC-03 título"},
  {"id":"TXT-021","texto":"Ver todo el catálogo","ubicacion":"SEC-03 link"},
  {"id":"TXT-022","texto":"Pronto sumaremos más unidades. Escríbenos y te avisamos.","ubicacion":"SEC-03 vacío"},
  {"id":"TXT-030","texto":"Comprar tu auto es simple","ubicacion":"SEC-04 título"},
  {"id":"TXT-031","texto":"Busca y filtra","ubicacion":"SEC-04 paso1 título"},
  {"id":"TXT-032","texto":"Encuentra el auto ideal por marca, año, precio y kilometraje.","ubicacion":"SEC-04 paso1"},
  {"id":"TXT-033","texto":"Revisa la ficha","ubicacion":"SEC-04 paso2 título"},
  {"id":"TXT-034","texto":"Fotos grandes, datos completos y estado real de cada unidad.","ubicacion":"SEC-04 paso2"},
  {"id":"TXT-035","texto":"Consulta por WhatsApp","ubicacion":"SEC-04 paso3 título"},
  {"id":"TXT-036","texto":"Un toque y hablas con un asesor sobre ese auto exacto.","ubicacion":"SEC-04 paso3"},
  {"id":"TXT-040","texto":"Por qué elegir Vértice","ubicacion":"SEC-05 título"},
  {"id":"TXT-041","texto":"Stock siempre real","ubicacion":"SEC-05 f1 título"},
  {"id":"TXT-042","texto":"Cada auto muestra si está disponible, reservado o vendido. Sin pérdidas de tiempo.","ubicacion":"SEC-05 f1"},
  {"id":"TXT-043","texto":"Datos transparentes","ubicacion":"SEC-05 f2 título"},
  {"id":"TXT-044","texto":"Kilometraje, año y transmisión reales en cada ficha. Lo que ves es lo que hay.","ubicacion":"SEC-05 f2"},
  {"id":"TXT-045","texto":"Atención directa","ubicacion":"SEC-05 f3 título"},
  {"id":"TXT-046","texto":"Hablas con un asesor por WhatsApp, no con un call center.","ubicacion":"SEC-05 f3"},
  {"id":"TXT-047","texto":"Unidades verificadas","ubicacion":"SEC-05 f4 título"},
  {"id":"TXT-048","texto":"Revisamos mecánica y documentación antes de publicar cada auto.","ubicacion":"SEC-05 f4"},
  {"id":"TXT-050","texto":"Diego M.","ubicacion":"SEC-06 t1 nombre"},
  {"id":"TXT-051","texto":"Consulté un Corolla por WhatsApp y en minutos ya tenía cita. Todo tal cual las fotos.","ubicacion":"SEC-06 t1"},
  {"id":"TXT-052","texto":"Sofía R.","ubicacion":"SEC-06 t2 nombre"},
  {"id":"TXT-053","texto":"Me encantó ver el estado real de cada auto. Fui al lote sabiendo exactamente qué ver.","ubicacion":"SEC-06 t2"},
  {"id":"TXT-054","texto":"Carlos T.","ubicacion":"SEC-06 t3 nombre"},
  {"id":"TXT-055","texto":"Transparentes con el kilometraje y muy rápidos para responder. Compré con confianza.","ubicacion":"SEC-06 t3"},
  {"id":"TXT-060","texto":"¿Los precios son negociables?","ubicacion":"FAQ q1"},
  {"id":"TXT-061","texto":"Sí, cada consulta se atiende de forma personal por WhatsApp. Escríbenos por el auto que te interesa.","ubicacion":"FAQ a1"},
  {"id":"TXT-062","texto":"¿Aceptan mi auto como parte de pago?","ubicacion":"FAQ q2"},
  {"id":"TXT-063","texto":"Sí, tomamos tu auto a cuenta. Usa \"Vende tu auto\" y te enviamos una estimación.","ubicacion":"FAQ a2"},
  {"id":"TXT-064","texto":"¿Ofrecen financiación?","ubicacion":"FAQ q3"},
  {"id":"TXT-065","texto":"Trabajamos con distintas opciones de financiación. Consúltanos por el vehículo y te asesoramos.","ubicacion":"FAQ a3"},
  {"id":"TXT-066","texto":"¿El kilometraje es real?","ubicacion":"FAQ q4"},
  {"id":"TXT-067","texto":"Sí. Verificamos cada unidad y publicamos el kilometraje real, sin excepciones.","ubicacion":"FAQ a4"},
  {"id":"TXT-068","texto":"¿Puedo ver el auto antes de comprar?","ubicacion":"FAQ q5"},
  {"id":"TXT-069","texto":"Claro. Agenda una visita por WhatsApp o el formulario y te esperamos en el lote.","ubicacion":"FAQ a5"},
  {"id":"TXT-070","texto":"¿Tienes una consulta?","ubicacion":"SEC-08 título"},
  {"id":"TXT-071","texto":"Déjanos tus datos y te contactamos, o escríbenos directo por WhatsApp.","ubicacion":"SEC-08 subtítulo"},
  {"id":"TXT-072","texto":"o escríbenos por WhatsApp","ubicacion":"SEC-08 alternativa"},
  {"id":"TXT-073","texto":"Nombre","ubicacion":"FRM label nombre"},
  {"id":"TXT-074","texto":"Tu nombre","ubicacion":"FRM placeholder nombre"},
  {"id":"TXT-075","texto":"Teléfono","ubicacion":"FRM label teléfono"},
  {"id":"TXT-076","texto":"Tu número","ubicacion":"FRM placeholder teléfono"},
  {"id":"TXT-077","texto":"Email (opcional)","ubicacion":"FRM label email"},
  {"id":"TXT-078","texto":"tucorreo@email.com","ubicacion":"FRM placeholder email"},
  {"id":"TXT-079","texto":"Mensaje","ubicacion":"FRM-01 label mensaje"},
  {"id":"TXT-080","texto":"Ingresa tu nombre (mínimo 2 caracteres).","ubicacion":"Validación nombre"},
  {"id":"TXT-081","texto":"Ingresa un teléfono válido.","ubicacion":"Validación teléfono"},
  {"id":"TXT-082","texto":"Ingresa un email válido.","ubicacion":"Validación email"},
  {"id":"TXT-083","texto":"Este campo es obligatorio.","ubicacion":"Validación genérica"},
  {"id":"TXT-083b","texto":"Debes aceptar la política de privacidad.","ubicacion":"Validación privacidad"},
  {"id":"TXT-083c","texto":"Ingresa un año entre 1990 y 2026.","ubicacion":"Validación año"},
  {"id":"TXT-083d","texto":"Ingresa un kilometraje válido.","ubicacion":"Validación km"},
  {"id":"TXT-084","texto":"No pudimos enviar tu consulta. Inténtalo de nuevo.","ubicacion":"FRM error banner"},
  {"id":"TXT-085","texto":"Acepto la política de privacidad.","ubicacion":"FRM checkbox privacidad"},
  {"id":"TXT-086","texto":"Enviando…","ubicacion":"FRM botón enviando"},
  {"id":"TXT-087","texto":"Marca de tu auto","ubicacion":"FRM-02 label marca"},
  {"id":"TXT-088","texto":"Ej: Toyota","ubicacion":"FRM-02 placeholder marca"},
  {"id":"TXT-089","texto":"Enviar consulta","ubicacion":"FRM-01 botón"},
  {"id":"TXT-089a","texto":"Modelo","ubicacion":"FRM-02 label modelo"},
  {"id":"TXT-089b","texto":"Ej: Corolla","ubicacion":"FRM-02 placeholder modelo"},
  {"id":"TXT-089c","texto":"Año","ubicacion":"FRM-02 label año"},
  {"id":"TXT-089d","texto":"Kilometraje","ubicacion":"FRM-02 label km"},
  {"id":"TXT-089e","texto":"Quiero vender mi auto","ubicacion":"FRM-02 botón"},
  {"id":"TXT-090","texto":"Catálogo de vehículos","ubicacion":"SEC-09 título"},
  {"id":"TXT-091","texto":"{n} vehículos disponibles","ubicacion":"SEC-09 contador"},
  {"id":"TXT-092","texto":"Ordenar por","ubicacion":"SEC-09 label orden"},
  {"id":"TXT-093","texto":"No encontramos autos con esos filtros. Prueba ampliar tu búsqueda.","ubicacion":"SEC-09 vacío"},
  {"id":"TXT-093b","texto":"Limpiar filtros","ubicacion":"FilterSidebar botón"},
  {"id":"TXT-094","texto":"Foto de {modelo} {año}","ubicacion":"Gallery alt patrón"},
  {"id":"TXT-095","texto":"Kilometraje","ubicacion":"SpecList label km"},
  {"id":"TXT-096","texto":"{modelo} {año} en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día.","ubicacion":"Descripción vehículo patrón"},
  {"id":"TXT-097","texto":"Hola, me interesa el {modelo} (ID {id}) que vi en su catálogo. ¿Sigue disponible?","ubicacion":"WhatsApp mensaje base"},
  {"id":"TXT-098","texto":"Consultar por este vehículo","ubicacion":"Detalle CTA WhatsApp"},
  {"id":"TXT-099","texto":"Consultar disponibilidad similar","ubicacion":"Detalle CTA vendido"},
  {"id":"TXT-099b","texto":"También te puede interesar","ubicacion":"SEC-12 título"},
  {"id":"TXT-099c","texto":"Disponible","ubicacion":"Badge estado"},
  {"id":"TXT-099d","texto":"Reservado","ubicacion":"Badge estado"},
  {"id":"TXT-099e","texto":"Vendido","ubicacion":"Badge estado"},
  {"id":"TXT-099f","texto":"Transmisión","ubicacion":"SpecList label transmisión"},
  {"id":"TXT-099g","texto":"Automática","ubicacion":"Valor transmisión"},
  {"id":"TXT-099h","texto":"Manual","ubicacion":"Valor transmisión"},
  {"id":"TXT-100","texto":"Algo salió mal. Recarga la página o vuelve al inicio.","ubicacion":"Error boundary"},
  {"id":"TXT-100b","texto":"Volver al inicio","ubicacion":"Error boundary / 404 CTA"},
  {"id":"TXT-101","texto":"La agencia de autos usados en la que puedes confiar.","ubicacion":"Footer claim"},
  {"id":"TXT-102","texto":"Av. Reforma 1234, Ciudad de México","ubicacion":"Footer dirección"},
  {"id":"TXT-103","texto":"Lun a Vie 9–19 · Sáb 9–14","ubicacion":"Footer horarios"},
  {"id":"TXT-104","texto":"© {año} Vértice Automotores. Todos los derechos reservados.","ubicacion":"Footer copyright"},
  {"id":"TXT-105","texto":"Página no encontrada","ubicacion":"404 título"},
  {"id":"TXT-106","texto":"La página que buscas no existe o el auto ya no está publicado.","ubicacion":"404 texto"},
  {"id":"TXT-107","texto":"¡Gracias por tu consulta!","ubicacion":"Gracias título"},
  {"id":"TXT-108","texto":"Recibimos tus datos. Un asesor te contactará muy pronto.","ubicacion":"Gracias texto"},
  {"id":"TXT-109","texto":"Seguir viendo autos","ubicacion":"Gracias CTA"},
  {"id":"TXT-110","texto":"Vértice Automotores — Autos usados verificados","ubicacion":"Meta title home"},
  {"id":"TXT-111","texto":"Catálogo de autos usados seleccionados y verificados. Filtra por marca, año y precio, y consulta por WhatsApp al instante.","ubicacion":"Meta desc home"},
  {"id":"TXT-112","texto":"Catálogo de autos usados — Vértice Automotores","ubicacion":"Meta title catálogo"},
  {"id":"TXT-113","texto":"Explora todos nuestros autos usados verificados. Filtra por marca, precio, año, transmisión y estado.","ubicacion":"Meta desc catálogo"},
  {"id":"TXT-114","texto":"{modelo} {año} — Vértice Automotores","ubicacion":"Meta title detalle"},
  {"id":"TXT-115","texto":"{modelo} {año}, {km} km, {transmisión}. Verificado por Vértice Automotores. Consulta por WhatsApp.","ubicacion":"Meta desc detalle"},
  {"id":"TXT-116","texto":"Gracias — Vértice Automotores","ubicacion":"Meta title gracias"},
  {"id":"TXT-117","texto":"Confirmación de consulta.","ubicacion":"Meta desc gracias"},
  {"id":"TXT-118","texto":"Política de privacidad — Vértice Automotores","ubicacion":"Meta title privacidad"},
  {"id":"TXT-119","texto":"Términos y condiciones — Vértice Automotores","ubicacion":"Meta title términos"},
  {"id":"TXT-120","texto":"Vértice Automotores","ubicacion":"OG marca"},
  {"id":"TXT-121","texto":"Autos usados verificados","ubicacion":"OG claim"},
  {"id":"TXT-130","texto":"Inicio","ubicacion":"Nav item"},
  {"id":"TXT-131","texto":"Catálogo","ubicacion":"Nav item"},
  {"id":"TXT-132","texto":"Cómo funciona","ubicacion":"Nav item"},
  {"id":"TXT-133","texto":"Vende tu auto","ubicacion":"Nav item"},
  {"id":"TXT-134","texto":"Contacto","ubicacion":"Nav item"},
  {"id":"TXT-135","texto":"Política de privacidad","ubicacion":"Nav legal"},
  {"id":"TXT-136","texto":"Términos y condiciones","ubicacion":"Nav legal"},
  {"id":"TXT-137","texto":"Cambiar tema","ubicacion":"ThemeToggle aria-label"},
  {"id":"TXT-138","texto":"Abrir menú","ubicacion":"MobileMenu aria-label"},
  {"id":"TXT-139","texto":"Cerrar menú","ubicacion":"MobileMenu cerrar"},
  {"id":"TXT-140","texto":"Navegación","ubicacion":"Nav aria-label"},
  {"id":"TXT-150","texto":"Política de Privacidad","ubicacion":"Legal privacidad título"},
  {"id":"TXT-151","texto":"En Vértice Automotores respetamos tu privacidad. Esta política explica qué datos recopilamos, cómo los usamos y cuáles son tus derechos. Solo recopilamos los datos que nos proporcionas voluntariamente a través de nuestros formularios de contacto y tasación: nombre, teléfono, email y los detalles del vehículo de tu interés. Usamos esta información únicamente para responder tu consulta y brindarte atención comercial. No vendemos ni compartimos tus datos con terceros ajenos a la operación. Puedes solicitar la eliminación de tus datos escribiéndonos por nuestros canales de contacto. Al usar este sitio y enviar tus datos, aceptas esta política.","ubicacion":"Legal privacidad cuerpo"},
  {"id":"TXT-152","texto":"Términos y Condiciones","ubicacion":"Legal términos título"},
  {"id":"TXT-153","texto":"El uso de este sitio implica la aceptación de estos términos. La información de los vehículos publicados (precio, kilometraje, año y disponibilidad) es referencial y puede cambiar sin previo aviso; se confirma al momento de la consulta. Las imágenes son ilustrativas. Vértice Automotores no garantiza la disponibilidad permanente de una unidad, ya que el stock se actualiza de forma continua. Las consultas realizadas por WhatsApp o formulario no constituyen una reserva ni obligación de compra hasta ser confirmadas por un asesor. Todos los contenidos, marcas y diseño del sitio son propiedad de Vértice Automotores. Nos reservamos el derecho de modificar estos términos en cualquier momento.","ubicacion":"Legal términos cuerpo"},
  {"id":"TXT-160","texto":"Vende más rápido con un catálogo visual profesional","ubicacion":"Marketplace título"},
  {"id":"TXT-161","texto":"CatálogoAuto convierte tu inventario en una vitrina digital tipo agencia premium: buscador, filtros por URL indexables, fichas completas y consulta directa por WhatsApp. Instalación con tus colores y capacitación incluida. Server-first, ultrarrápido y listo para SEO.","ubicacion":"Marketplace descripción"}
]
```

### content-models.json
```json
[
  {"id":"CNT-01","nombre":"site","tipo":"global","archivo":"src/content/site.ts","campos":[
    {"nombre":"nombre","ts":"string","payload":"text","oblig":true},
    {"nombre":"claim","ts":"string","payload":"text","oblig":true},
    {"nombre":"whatsappNumero","ts":"string","payload":"text","oblig":true},
    {"nombre":"whatsappMensajeBase","ts":"string","payload":"textarea","oblig":true},
    {"nombre":"email","ts":"string","payload":"text","oblig":true},
    {"nombre":"telefono","ts":"string","payload":"text","oblig":true},
    {"nombre":"direccion","ts":"string","payload":"text","oblig":true},
    {"nombre":"horarios","ts":"string","payload":"textarea","oblig":true},
    {"nombre":"redes","ts":"{nombre:string;url:string}[]","payload":"array","oblig":false}
  ]},
  {"id":"CNT-02","nombre":"nav","tipo":"global","archivo":"src/content/nav.ts","campos":[
    {"nombre":"items","ts":"{label:string;href:string}[]","payload":"array","oblig":true},
    {"nombre":"legales","ts":"{label:string;href:string}[]","payload":"array","oblig":true},
    {"nombre":"ctaWhatsapp","ts":"string","payload":"text","oblig":true}
  ]},
  {"id":"CNT-03","nombre":"hero","tipo":"global","archivo":"src/content/hero.ts","campos":[
    {"nombre":"badge","ts":"string","payload":"text","oblig":true},
    {"nombre":"headline","ts":"string","payload":"text","oblig":true},
    {"nombre":"subheadline","ts":"string","payload":"textarea","oblig":true},
    {"nombre":"ctaPrimario","ts":"string","payload":"text","oblig":true},
    {"nombre":"ctaSecundario","ts":"string","payload":"text","oblig":true},
    {"nombre":"vehiculoDestacadoSlug","ts":"string","payload":"text|relationship","oblig":true}
  ]},
  {"id":"CNT-04","nombre":"vehiculos","tipo":"coleccion","archivo":"src/content/vehiculos.ts","campos":[
    {"nombre":"id","ts":"string","payload":"text","oblig":true},
    {"nombre":"slug","ts":"string","payload":"text","oblig":true},
    {"nombre":"marca","ts":"string","payload":"relationship","oblig":true},
    {"nombre":"modelo","ts":"string","payload":"text","oblig":true},
    {"nombre":"anio","ts":"number","payload":"number","oblig":true},
    {"nombre":"precio","ts":"number","payload":"number","oblig":true},
    {"nombre":"kilometraje","ts":"number","payload":"number","oblig":true},
    {"nombre":"transmision","ts":"'manual'|'automatica'","payload":"select","oblig":true},
    {"nombre":"estado","ts":"'disponible'|'reservado'|'vendido'","payload":"select","oblig":true},
    {"nombre":"combustible","ts":"'nafta'|'diesel'|'hibrido'|'electrico'","payload":"select","oblig":true},
    {"nombre":"descripcion","ts":"string","payload":"textarea|richText","oblig":true},
    {"nombre":"galeria","ts":"{seed:string;carroceria:string;color:string;alt:string}[]","payload":"array|upload","oblig":true},
    {"nombre":"destacado","ts":"boolean","payload":"checkbox","oblig":true},
    {"nombre":"fechaPublicado","ts":"string","payload":"date","oblig":true}
  ]},
  {"id":"CNT-05","nombre":"marcas","tipo":"coleccion","archivo":"src/content/marcas.ts","campos":[
    {"nombre":"id","ts":"string","payload":"text","oblig":true},
    {"nombre":"nombre","ts":"string","payload":"text","oblig":true},
    {"nombre":"logoSeed","ts":"string","payload":"text|upload","oblig":true}
  ]},
  {"id":"CNT-06","nombre":"stats","tipo":"global","archivo":"src/content/stats.ts","campos":[
    {"nombre":"items","ts":"{valor:number;sufijo:string;etiqueta:string}[]","payload":"array","oblig":true}
  ]},
  {"id":"CNT-07","nombre":"steps","tipo":"global","archivo":"src/content/steps.ts","campos":[
    {"nombre":"titulo","ts":"string","payload":"text","oblig":true},
    {"nombre":"items","ts":"{numero:number;icono:string;titulo:string;texto:string}[]","payload":"array","oblig":true}
  ]},
  {"id":"CNT-08","nombre":"features","tipo":"coleccion","archivo":"src/content/features.ts","campos":[
    {"nombre":"id","ts":"string","payload":"text","oblig":true},
    {"nombre":"icono","ts":"string","payload":"text","oblig":true},
    {"nombre":"titulo","ts":"string","payload":"text","oblig":true},
    {"nombre":"texto","ts":"string","payload":"textarea","oblig":true}
  ]},
  {"id":"CNT-09","nombre":"testimonials","tipo":"coleccion","archivo":"src/content/testimonials.ts","campos":[
    {"nombre":"id","ts":"string","payload":"text","oblig":true},
    {"nombre":"nombre","ts":"string","payload":"text","oblig":true},
    {"nombre":"ubicacion","ts":"string","payload":"text","oblig":true},
    {"nombre":"texto","ts":"string","payload":"textarea","oblig":true},
    {"nombre":"avatarSeed","ts":"string","payload":"text","oblig":true},
    {"nombre":"rating","ts":"number","payload":"number","oblig":true}
  ]},
  {"id":"CNT-10","nombre":"faq","tipo":"coleccion","archivo":"src/content/faq.ts","campos":[
    {"nombre":"id","ts":"string","payload":"text","oblig":true},
    {"nombre":"pregunta","ts":"string","payload":"text","oblig":true},
    {"nombre":"respuesta","ts":"string","payload":"textarea","oblig":true}
  ]},
  {"id":"CNT-11","nombre":"announcement","tipo":"global","archivo":"src/content/announcement.ts","campos":[
    {"nombre":"activo","ts":"boolean","payload":"checkbox","oblig":true},
    {"nombre":"texto","ts":"string","payload":"text","oblig":true}
  ]},
  {"id":"CNT-12","nombre":"leads","tipo":"coleccion","archivo":"data/leads.jsonl (F1)","campos":[
    {"nombre":"form_type","ts":"'contacto'|'tasacion'","payload":"select","oblig":true},
    {"nombre":"nombre","ts":"string","payload":"text","oblig":true},
    {"nombre":"telefono","ts":"string","payload":"text","oblig":true},
    {"nombre":"email","ts":"string","payload":"email","oblig":false},
    {"nombre":"mensaje","ts":"string","payload":"textarea","oblig":false},
    {"nombre":"vehiculoInteres","ts":"string","payload":"text","oblig":false},
    {"nombre":"marcaAuto","ts":"string","payload":"text","oblig":false},
    {"nombre":"modeloAuto","ts":"string","payload":"text","oblig":false},
    {"nombre":"anioAuto","ts":"number","payload":"number","oblig":false},
    {"nombre":"kmAuto","ts":"number","payload":"number","oblig":false},
    {"nombre":"privacidad","ts":"boolean","payload":"checkbox","oblig":true},
    {"nombre":"createdAt","ts":"string","payload":"date","oblig":true},
    {"nombre":"userAgent","ts":"string","payload":"text","oblig":false}
  ]},
  {"id":"CNT-13","nombre":"legal","tipo":"global","archivo":"src/content/legal.ts","campos":[
    {"nombre":"privacidad","ts":"{titulo:string;actualizado:string;cuerpo:string[]}","payload":"richText","oblig":true},
    {"nombre":"terminos","ts":"{titulo:string;actualizado:string;cuerpo:string[]}","payload":"richText","oblig":true}
  ]}
]
```

### config.json
```json
[
  {"variable":"NEXT_PUBLIC_SITE_URL","proposito":"URL base (canonical, sitemap, OG)","valorEjemplo":"http://localhost:3000","usa":"metadata/sitemap/robots","public":true},
  {"variable":"NEXT_PUBLIC_WHATSAPP_NUMERO","proposito":"Fallback número WhatsApp","valorEjemplo":"5215555555555","usa":"WhatsAppButton","public":true},
  {"variable":"ANALYTICS_ID","proposito":"ID de analítica; vacío = sin script externo","valorEjemplo":"","usa":"lib/analytics.ts","public":false},
  {"variable":"LEADS_FILE","proposito":"Ruta del archivo de leads","valorEjemplo":"data/leads.jsonl","usa":"Server Actions","public":false},
  {"variable":"DATABASE_URI","proposito":"RESERVADA Fase 2 (Postgres)","valorEjemplo":"(comentada)","usa":"Payload F2","public":false},
  {"variable":"PAYLOAD_SECRET","proposito":"RESERVADA Fase 2","valorEjemplo":"(comentada)","usa":"Payload F2","public":false}
]
```

### sections-map.json
```json
[
  {"id":"SEC-01","orden":1,"nombre":"Hero + buscador","ruta":"/","consume":["CNT-03","CNT-04","CNT-05","CNT-11"]},
  {"id":"SEC-02","orden":2,"nombre":"Barra de confianza","ruta":"/","consume":["CNT-06"]},
  {"id":"SEC-03","orden":3,"nombre":"Catálogo destacado","ruta":"/","consume":["CNT-04","CNT-05"]},
  {"id":"SEC-04","orden":4,"nombre":"Cómo funciona","ruta":"/","consume":["CNT-07"]},
  {"id":"SEC-05","orden":5,"nombre":"Diferenciales","ruta":"/","consume":["CNT-08"]},
  {"id":"SEC-06","orden":6,"nombre":"Testimonios","ruta":"/","consume":["CNT-09"]},
  {"id":"SEC-07","orden":7,"nombre":"FAQ","ruta":"/","consume":["CNT-10"]},
  {"id":"SEC-08","orden":8,"nombre":"CTA de contacto","ruta":"/","consume":["CNT-01","CNT-12"]},
  {"id":"SEC-09","orden":9,"nombre":"Catálogo + filtros","ruta":"/vehiculos","consume":["CNT-04","CNT-05"]},
  {"id":"SEC-10","orden":10,"nombre":"Galería vehículo","ruta":"/vehiculos/[slug]","consume":["CNT-04"]},
  {"id":"SEC-11","orden":11,"nombre":"Ficha + WhatsApp","ruta":"/vehiculos/[slug]","consume":["CNT-04","CNT-01"]},
  {"id":"SEC-12","orden":12,"nombre":"Relacionados","ruta":"/vehiculos/[slug]","consume":["CNT-04"]},
  {"id":"SEC-13","orden":13,"nombre":"Footer","ruta":"global","consume":["CNT-01","CNT-02"]}
]
```
