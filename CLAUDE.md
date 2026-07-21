# CLAUDE.md — Blueprint 1: Sistema para Autolotes (Catálogo Visual)

Contexto persistente del proyecto para los agentes del pipeline.

## 1. Reglas de arquitectura

**Leé `ARQUITECTURA.md` en la raíz ANTES de escribir código.** Contiene el stack
obligatorio (Next.js App Router + Tailwind + shadcn/Radix + Framer Motion), la
estructura de carpetas exacta, las reglas de seguridad y las reglas de diseño de las
skills. El orquestador verifica varias de esas reglas mecánicamente tras cada paso.

## 2. Fase actual

- **Fase 1 — Frontend (en curso):** solo `(frontend)`, componentes, bloques y
  `src/content/` tipado. NO instalar Payload, NO crear `(payload)` ni `src/collections/`
  ni tocar bases de datos: eso ocurre en la Fase 2, tras la revisión humana.

## 3. Estado del proyecto / sistemas implementados

**Paso 011 completo:** **QA GATE del esqueleto navegable** (regresión, sin features nuevas). Esqueleto
verificado sólido antes del skin (12-15): shell + home (8 SEC) + catálogo/detalle/auxiliares.
**Regresión real encontrada y corregida (bloqueaba el gate):** `npm run lint` fallaba (`next lint`
fue **eliminado en Next 16** — `next` interpretaba `lint` como directorio, exit 1). Fix: nuevo
`eslint.config.mjs` (flat config de ESLint 10) + script `lint` → `eslint .`. Complicación de entorno:
`eslint-config-next` empaqueta `typescript-eslint`, que **aborta al cargar bajo TypeScript 7.0** (el
proyecto usa TS 7.0.2), así que su flat config completo NO se puede usar; el config propio evita
`typescript-eslint` y parsea TS/TSX con el parser Babel de Next (`eslint-config-next/parser`,
TS+JSX-aware, independiente de la versión de TS) — envuelto para descartar su `scopeManager` (API
vieja de eslint-scope; ESLint 10 espera `scopeManager.addGlobals`) y dejar que ESLint construya el
suyo. Reglas: Next `core-web-vitals` (21) + `react-hooks` clásicas (rules-of-hooks/exhaustive-deps).
Cero deps nuevas; 72 archivos linteados; reglas verificadas disparando sobre una violación. **Segundo
hallazgo real (axe):** el badge "Disponible" (`bg-success/15 text-success`, 12px) en tema **light**
tenía contraste 4.13 < 4.5 AA. Fix SÓLO en `tokens.css`: `--success` light `#0E7A46 → #0A6236`
(contraste ≈5.5 sobre el tint; dark mantiene `#3CCB7F`). Verificado que `reservado`(4.52)/`vendido`(5.29)
ya pasaban y que `anuncio`/`primary` (que compone sobre el atmosphere del Hero) NO lo marca axe — no
se tocó `--primary` para no alterar los CTAs. **Arnés ampliado** (`e2e/qa-gate.spec.ts`, sin skips):
paridad responsive `@smoke` (scrollWidth ≤ clientWidth en **320/390/768/1440/1920** para `/`,
`/vehiculos` y detalle — cero scroll horizontal); axe `@a11y` en **ambos temas** sobre `/vehiculos`,
detalle y **home con el menú mobile abierto** (foco atrapado en el diálogo Radix); y screenshots
full-page de catálogo/detalle × 3 bp × 2 temas. **Checklist visual 100% ok** (52 screenshots revisados
manualmente: Hero H1/subheadline/QuickSearch/CTA sin scroll a 1440; TrustBar 4 métricas 2×2→fila;
FeaturedCatalog 7 cards grid 1/2/3 con estado/precio/año/km/transmisión; HowItWorks 3 pasos numerados;
Differentiators 4 features; Testimonials 3 con avatar determinístico/estrellas/cita; Faq 5 preguntas;
ContactCta título/subtítulo/form placeholder/WhatsApp; Footer 4 columnas + © 2026; /vehiculos contador
12 = 12 cards y filtro por URL 12→8; detalle galería+ficha+relacionados). **Estado del arnés:** lint 0,
typecheck 0, check:tokens OK, check:content OK, `test:e2e:smoke` **17 passed/0 skipped**, `test:a11y`
**8 passed** (home dark/light + catálogo dark/light + detalle dark/light + home-menú dark/light, 0 serias),
`test:e2e` completo 25 passed. Sin PENDIENTES CRÍTICOS. Nota (ya conocida del paso 10, fuera de scope):
la ruta *totalmente* inexistente cae en el `__next_error__` genérico por falta de `src/app/layout.tsx`
raíz — evaluar en QA 19/20. El overlay "N" flotante en algunos screenshots de sección es el indicador
de `next dev`, no un elemento del sitio.

**Paso 010 completo:** **rutas de catálogo y detalle, versión estructural** (SEC-09…12 + páginas
auxiliares). `(frontend)/vehiculos/page.tsx` (SEC-09, RSC dinámica por `searchParams`): título
TXT-090 + contador `catalogoContador(n)` TXT-091 (patrón `{n} vehículos disponibles`, `aria-live`);
`FiltroGrupo` local (Marca/Estado/Transmisión, `catalogoFiltroLabels` nuevos) renderiza links que
togglean su valor en la URL vía `buildToggleHref`/`toURLSearchParams` (multi-valor con
`URLSearchParams.append`, sin client-state — el `FilterSidebar` real CMP-15 con fieldset/checkbox
llega en 16); orden TXT-092 + `catalogoOrdenOpciones` (5 presets a `filterVehiculos`); vacío
TXT-093 + botón TXT-093b; grid 1/2/3 col de `VehicleCard`. `(frontend)/vehiculos/[slug]/page.tsx`
(SEC-10/11/12): `generateStaticParams` desde `getAllSlugs`, `notFound()` si `getVehiculoBySlug`
no resuelve; galería estructural (imagen principal + thumbs estáticos, sin interacción — CMP-16
real en 17); ficha con `dl` de specs (Marca/Año/Kilometraje TXT-095/Transmisión TXT-099f), botón
WhatsApp inline (`buildWhatsappUrl` con modelo+id) con copy TXT-098/TXT-099 según `estado==="vendido"`
(WhatsApp flotante CMP-17 en 17); relacionados TXT-099b vía `getRelacionados` (3 `VehicleCard`).
Auxiliares: `gracias/page.tsx` (TXT-107/108/109, lee `?tipo` sin variar el texto —el guion sólo
define un mensaje—, `metadata.robots noindex`); `privacidad/page.tsx` y `terminos/page.tsx`
(`legal.privacidad`/`legal.terminos` + `formatFecha` nuevo en `format.ts`); `not-found.tsx` (TXT-105/
106) y `error.tsx` (`'use client'`, TXT-100) comparten CTA TXT-100b, contenido nuevo en
`src/content/errors.ts`. Nuevos consts documentados en `vehiculos.ts` (catalogoTitulo/Contador/
OrdenLabel/OrdenOpciones/FiltroVacio/LimpiarFiltros/FiltroLabels, specLabel*, detalleCta*,
relacionadosTitulo) y `leads.ts` (gracias*); PENDING de `check-content.ts` podado de los IDs recién
agregados (090-093b/098/099/099b/100/100b/105-109). **Bug real encontrado y corregido:** `notFound()`
dispara el `HTTPAccessFallbackBoundary` de Next 16 como render diferido al cliente — el script
anti-FOUC como *texto hijo* de `<script>` (`<script>{themeScript}</script>`) sólo lo ejecuta el
parser HTML del navegador en el primer parseo, no React al reconciliar esa rama; quedaba
`data-theme` sin fijar en `not-found.tsx`/`error.tsx` y, como `tokens.css` sólo definía colores bajo
`[data-theme="…"]`, la página quedaba sin ningún color resuelto (no sólo con el tema "equivocado").
Se probó primero `dangerouslySetInnerHTML` para forzar la ejecución del script, pero el orquestador
lo marcó como violación de ARQUITECTURA.md (exige sanitizar con DOMPurify, que no aplica a JS
inline) — y además NO arreglaba el warning de React en ese boundary, así que se revirtió a texto
hijo (el sink correcto según la regla). El fix real es sólo en `tokens.css`: los tokens de color
ahora viven también en `:root` (mismos valores que `[data-theme="dark"]`, tema principal del LDD)
para que la página nunca quede sin colores resueltos si el script no corrió a tiempo;
`[data-theme="dark"|"light"]` siguen pisando `:root` sin cambio de comportamiento en el resto del
sitio. **Límite conocido, fuera de este paso:** una
ruta *totalmente* inexistente (sin match con ningún segmento, p.ej. `/typo-random`) cae en el
`__next_error__` genérico de Next (sin CSS/tema) porque el proyecto no tiene `src/app/layout.tsx`
raíz — sólo `(frontend)/layout.tsx` — y Next 16 sin el flag experimental `globalNotFound` no puede
componer ese caso con nuestro layout; el propio `notFound()` de `/vehiculos/[slug]` (caso que SÍ
pide el prompt) ya renderiza bien gracias al fallback de `:root` de arriba, pero conserva un
`console.error` de React ("Encountered a script tag…") específico de ese boundary — por eso el
nuevo test e2e del slug inválido no usa `expectNoConsoleErrors` (un 404 real también deja su propio
`Failed to load resource: 404`, no es un bug de la app). Resolver el caso global requeriría mover
`<html>/<body>` a un `src/app/layout.tsx` raíz (rompe el aislamiento frontend/Payload del §1 de
ARQUITECTURA.md si no se hace con cuidado) — evaluar en un paso de QA (11/19/20). E2E: `smoke.spec.ts`
desmarcado completo (11 rutas `ready`, cada una assert un TXT clave), test nuevo de 404 de slug y
test de filtro `?estado=disponible` (contador baja de 12 a 8, coincide con las cards). Verde:
typecheck 0, check:tokens OK, check:content OK, `test:e2e` 15 passed/0 skipped, `test:a11y` 2 passed
(dark+light, 0 serias, sólo corre sobre `/`). Cero deps nuevas.

**Paso 009 completo:** **home completo, versión estructural** (SEC-01…08, layout/contenido reales;
skin final y animaciones ANM-xx llegan en 12-15). 8 bloques nuevos en `src/components/blocks/`,
todos RSC, montados en `(frontend)/page.tsx` en orden LDD §2: `Hero.tsx` (SEC-01: Badge+H1+subheadline
+ CTA primario `/vehiculos` y secundario `#como-funciona`; QuickSearch placeholder de 3 `<select>`
nativos —Marca/Año/Precio, labels nuevos `quickSearchLabels` en `hero.ts`, TXT-006/008/009/009b— +
botón `type="button"` sin submit real (CMP-14 funcional en 12); `VehicleRender` del destacado
—`getVehiculoBySlug(hero.vehiculoDestacadoSlug)`— sobre `HeroAtmosphere`; grid 1 col mobile /
12 col md+ con texto en col-span-7 y render en col-span-5, sin ratios arbitrarios). `TrustBar.tsx`
(SEC-02: grid 2×2 mobile → 4 col `sm:divide-x` desde tablet; valor final directo, sin contador aún).
`FeaturedCatalog.tsx` (SEC-03: título+link nuevos en `vehiculos.ts` —`catalogoDestacadoTitulo/Link/
Vacio`, TXT-020/021/022—; chips "Todos"/"Disponibles"/marcas con `Button` `type="button"` no
funcionales aún; grid 1/2/3 col de `getDestacados()` —7 unidades— vía `VehicleCard`). `HowItWorks.tsx`
(SEC-04, `id="como-funciona"`: `steps.titulo` + 3 `Card` numeradas con `Icon` dinámico). `Differentiators.tsx`
(SEC-05: `featuresTitulo` + 4 features, icono en contenedor `bg-muted`). `Testimonials.tsx` (SEC-06:
título nuevo `testimonialsTitulo` en `testimonials.ts` + 3 `Avatar`/estrellas Star con calificación
`sr-only`). `Faq.tsx` (SEC-07: `<details>/<summary>` nativos —foco/teclado/aria-expanded del navegador—,
primer item abierto; Accordion real CMP-05 en 14). `ContactCta.tsx` (SEC-08, `id="contacto"`: título/
subtítulo/alternativa WhatsApp nuevos en `leads.ts` —TXT-070/071/072— + placeholder de `Field`
—labels nuevos `frmLabel*`/`frmBotonContacto`, TXT-073/075/077/079/085/089— con botón `type="button"`
SIN submit —Server Action FRM-01 real en 15—). Ancla `#tasacion` = `<div>` `sr-only` placeholder
(SEC-09/FRM-02 viven en footer/nav, sin sección dedicada en home). Nuevos: `ui/Icon.tsx` (whitelist
de 14 iconos lucide con import estático — jamás `import()` dinámico por string — fallback a `Car`
ante nombre desconocido) y `ui/VehicleCard.tsx` (CMP-13 mínimo: media+badge de estado superpuesto+
modelo/año+km·transmisión+`PriceTag`; toda la card es un `<a>` a `/vehiculos/[slug]`; usa `estadoLabels`/
`transmisionLabels` nuevos en `vehiculos.ts`, TXT-099c/d/e/g/h). `page.tsx` reemplaza por completo
la página temporal de swatches del paso 02. Cero deps nuevas. Verificado visualmente con Playwright
en 390/768/1440 × dark/light: sin scroll horizontal en ningún breakpoint, 8 secciones con contenido
real, jerarquía correcta. E2E: nuevo `e2e/home.spec.ts` (@smoke: 8 secciones por TXT clave —002/020/
030/040/070—, anclas `#como-funciona`/`#tasacion`/`#contacto`, ≥6 cards a `/vehiculos/`; screenshots
por sección × 3bp en dark). Verde: typecheck 0, check:tokens OK, check:content OK (matches subieron,
PENDING podado de los IDs recién agregados —006/020/021/022/070/071/072/077/085/089/099g—), test:e2e
8 passed/5 skipped (rutas de 10/11), test:a11y 2 passed (dark+light, 0 serias). Pendiente explícito:
skin final (bordes/sombras/motion ANM-01..11), QuickSearch/chips/filtros funcionales, Accordion real,
formularios con Server Action — todo en 12-15.

**Paso 008 completo:** **shell del sitio** (chrome) montado en el layout raíz con skip-link y
landmarks (`header`/`nav`/`main#main`/`footer`). `ThemeToggle.tsx` (CMP-11, reescrito, client):
botón-ícono Sun/Moon 44px, `aria-label="Cambiar tema"` (TXT-137) + `aria-pressed`, conmuta
`data-theme` en `<html>`, persiste en `localStorage('theme')` y NO reaplica en efecto tardío

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Graphify

- Última actualización (paso 011, `graphify . --update --code-only`): **555 nodos, 727 aristas,
  45 comunidades** (3 archivos de código re-extraídos, 85 cacheados). `graphify-out/` está en
  `.gitignore` (no se commitea). Navegación: `graphify query "<pregunta>"` / `graphify explain "<X>"`.

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env.example`
- `.gitignore`
- `.mcp.json`
- `ARQUITECTURA.md`
- `CLAUDE.md`
- `LDD.md`
- `data/strings.json`
- `design-system/catalogoauto/MASTER.md`
- `e2e/a11y.spec.ts`
- `e2e/helpers.ts`
- `e2e/home.spec.ts`
- `e2e/shell.spec.ts`
- `e2e/smoke.spec.ts`
- `historial_prompts.md`
- `idea.md`
- `lighthouserc.js`
- `next-env.d.ts`
- `package-lock.json`
- `package.json`
- `playwright.config.ts`
- `postcss.config.mjs`
- `prompts/001-setup-versiones-fijadas-git-y-claude.md`
- `prompts/002-fundacion-visual-tokens-dual-tailwin.md`
- `prompts/003-contenido-estatico-globals-y-colecci.md`
- `prompts/004-contenido-de-vehiculos-helpers-de-da.md`
- `prompts/005-assets-por-codigo-logo-atmosfera-ren.md`
- `prompts/006-libreria-ui-base-canonicos-pricetag.md`
- `prompts/007-arnes-de-verificacion-playwright-che.md`
- `prompts/008-shell-navshell-mobilemenu-footershel.md`
- `prompts/009-todas-las-secciones-de-home-version.md`
- `prompts/010-rutas-de-catalogo-y-detalle-version.md`
- `prompts/011-qa-gate-del-esqueleto-navegable.md`
- `prompts/012-hero-quicksearch-skin-final-sec-01.md`
- `prompts/013-catalogo-destacado-vehiclecard-barra.md`
- `prompts/014-como-funciona-diferenciales-testimon.md`
- `prompts/015-formularios-end-to-end-pagina-de-gra.md`
- `prompts/016-catalogo-vehiculos-filtersidebar-por.md`
- `prompts/017-detalle-del-vehiculo-gallery-speclis.md`
- `prompts/018-seo-og-por-codigo-json-ld-sitemap-ro.md`
- `prompts/019-qa-gate-del-producto-animaciones-acc.md`
- `prompts/020-qa-integral-contra-el-ldd-cross-engi.md`
- `prompts/021-build-de-produccion-cierre-de-fase-1.md`
- `prompts-raw.md`
- `public/fonts/OFL.txt`
- `public/fonts/space-grotesk-latin-ext-wght-normal.woff2`
- `public/fonts/space-grotesk-latin-wght-normal.woff2`
- `scripts/check-content.ts`
- `scripts/check-tokens.sh`
- `src/app/(frontend)/error.tsx`
- `src/app/(frontend)/globals.css`
- `src/app/(frontend)/icon.svg`
- `src/app/(frontend)/layout.tsx`
- `src/app/(frontend)/not-found.tsx`
- `src/app/(frontend)/page.tsx`
- `src/app/(frontend)/tokens.css`
- `src/components/blocks/ContactCta.tsx`
- `src/components/blocks/Differentiators.tsx`
- `src/components/blocks/Faq.tsx`
- `src/components/blocks/FeaturedCatalog.tsx`
- `src/components/blocks/Hero.tsx`
- `src/components/blocks/HowItWorks.tsx`
- `src/components/blocks/Testimonials.tsx`
- `src/components/blocks/TrustBar.tsx`
- `src/components/ui/Avatar.tsx`
- `src/components/ui/Badge.tsx`
- `src/components/ui/Button.tsx`
- `src/components/ui/Card.tsx`
- `src/components/ui/Field.tsx`
- `src/components/ui/FooterShell.tsx`
- `src/components/ui/Icon.tsx`
- `src/components/ui/MobileMenu.tsx`
- `src/components/ui/NavScroll.tsx`
- `src/components/ui/NavShell.tsx`
- `src/components/ui/PriceTag.tsx`
- `src/components/ui/Skeleton.tsx`
- `src/components/ui/ThemeToggle.tsx`
- `src/components/ui/VehicleCard.tsx`
- `src/content/announcement.ts`
- `src/content/errors.ts`
- `src/content/faq.ts`
- `src/content/features.ts`
- `src/content/hero.ts`
- `src/content/index.ts`
- `src/content/leads.ts`
- `src/content/legal.ts`
- `src/content/marcas.ts`
- `src/content/nav.ts`
- `src/content/site.ts`
- `src/content/stats.ts`
- `src/content/steps.ts`
- `src/content/testimonials.ts`
- `src/content/vehiculos.ts`
- `src/lib/analytics.ts`
- `src/lib/assets/Avatar.tsx`
- `src/lib/assets/BrandLogo.tsx`
- `src/lib/assets/HeroAtmosphere.tsx`
- `src/lib/assets/Logo.tsx`
- `src/lib/assets/VehicleRender.tsx`
- `src/lib/assets/seed.ts`
- `src/lib/fonts.ts`
- `src/lib/format.ts`
- `src/lib/theme-script.ts`
- `src/lib/utils.ts`
- `src/lib/vehiculos.ts`
- `src/lib/whatsapp.ts`
- `tailwind.config.ts`
- `tsconfig.json`
- `tsconfig.tsbuildinfo`
- `validation-report.md`
