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

**Paso 018 completo:** **SEO, OG por código, JSON-LD, sitemap/robots, analítica y legales skin** (AST-04, TXT-110-121,
eventos §9). **Nuevos** (whitelist): `lib/seo.ts` — `siteUrl` (de `NEXT_PUBLIC_SITE_URL`, fallback localhost:3000),
`toJsonLdScript(data)` (serializa un dato PROPIO — nunca input de usuario — para el sink `dangerouslySetInnerHTML` de
`<script type="application/ld+json">`: escapa `<` a `<` y pasa por `DOMPurify.sanitize(…, {ALLOWED_TAGS:[]})` como
defensa en profundidad; **excepción documentada en `check-tokens.sh`** (grep de dangerouslySetInnerHTML ignora
`toJsonLdScript` además de `DOMPurify`/`themeScript`) — esto resuelve la violación que había señalado el orquestador
sobre `page.tsx`/`vehiculos/[slug]/page.tsx`), `jsonLdVehicle(v, marcaNombre)` (Vehicle+Offer, `priceCurrency` MXN,
`availability` disponible→InStock/reservado→LimitedAvailability/vendido→SoldOut), `jsonLdDealer()` (AutoDealer con
`site.nombre/direccion/telefono/horarios`). `opengraph-image.tsx` (raíz, home+fallback) y
`vehiculos/[slug]/opengraph-image.tsx` (modelo+año+precio): `ImageResponse` de `next/og` 1200×630, hex **literales** en
`style` (satori no resuelve `var(--token)` fuera del DOM del navegador — **excepción explícita en `check-tokens.sh`** por
path `opengraph-image.tsx`, mismos valores que `[data-theme="dark"]`); sin `fonts` propio (el woff2 self-hosted no lo
decodifica el motor de satori — "Unsupported OpenType signature wOF2" — usa el fallback embebido, nunca CDN de Google
Fonts). `sitemap.ts` (rutas estáticas + un `getAllSlugs()` por vehículo, `/gracias` fuera) y `robots.ts` (allow todo,
disallow `/gracias`, referencia `sitemap.xml`). **Metadata por ruta:** `metadata`/`generateMetadata` en cada page con
`alternates.canonical`; `/gracias` con `robots:{index:false,follow:false}`; detalle usa `generateMetadata` async
(`params` es `Promise` en Next 16) para el patrón TXT-114/115. `layout.tsx` agrega `metadataBase` (de `siteUrl`) y
`viewport.themeColor` por `prefers-color-scheme` (hex literales — es un objeto de metadata, no className/style, no
dispara check:tokens). `content/site.ts` suma `ogClaim` (TXT-121) y los helpers `metaHomeTitulo/Descripcion`,
`metaCatalogoTitulo/Descripcion`, `metaDetalleTitulo/Descripcion` (funciones, patrón dinámico), `metaGraciasTitulo/
Descripcion`, `metaPrivacidadTitulo`, `metaTerminosTitulo` — cubren TXT-110-119 (TXT-120 ya era `site.nombre`).
**Analítica:** `trackEvent` ahora también dispara un `CustomEvent("trackEvent")` incondicional en `window` (sin red, sin
depender de `ANALYTICS_ID`) para que los e2e puedan interceptar los 6 eventos sin un proveedor externo; la rama
`dataLayer` sigue detrás de `ANALYTICS_ID` (sin prefijo `NEXT_PUBLIC_` → siempre `undefined` en cliente en Fase 1, por
diseño). `lead_submit` se movió de las Server Actions (`leads.ts`, que no tienen `window`) a `ui/LeadTracker.tsx`
(`'use client'`, dispara en `useEffect` al montar `/gracias`, mismo patrón que `vehiculo_view` en `WhatsAppButton`);
`search_submit`/`filter_apply`/`whatsapp_vehiculo_click`/`vehiculo_view`/`theme_toggle` ya disparaban desde pasos previos
(auditados, sin cambios). **e2e nuevo** (`e2e/seo.spec.ts`): título/descripción/canonical por ruta + noindex de
`/gracias`; JSON-LD parseado (`AutoDealer` en home, `Vehicle`+`Offer` en detalle con los 3 `availability`); OG
(`og:image` real de la página, 200 + `image/png`) en home y detalle; sitemap incluye estáticas+12 slugs y excluye
`/gracias`; robots con `Disallow: /gracias` y `Sitemap:`; los 6 eventos interceptados vía `CustomEvent` (con
`waitForTrackedEvent` para los que disparan en `useEffect` post-hidratación); screenshots legales+404 3bp×2temas.
**Verificado en navegador:** OG de home y detalle abiertas como PNG (fondo grafito, logo, claim/precio correctos);
JSON-LD válido servido en `/`. **Verde:** lint 0, typecheck 0, check:tokens OK (con las 2 excepciones nuevas
documentadas), check:content OK, `test:a11y` 15 passed, `test:e2e` 85 passed (una corrida tuvo 1 flake transitorio de
`shell.spec.ts` bajo 3 workers — mismo patrón de saturación de CPU documentado en el paso 017 — verde en solitario y en
la corrida siguiente completa). **Una dep nueva:** `isomorphic-dompurify` (sanitización de JSON-LD, exigida por
ARQUITECTURA.md §6).

**Paso 017 completo:** **Detalle del vehículo skin final** (SEC-10/11/12, CMP-16 Gallery, CMP-17 WhatsAppButton, CMP-18
SpecList, ANM-06 slide, ANM-07 pulso, TXT-094-099h). **Nuevos** (whitelist): `ui/Gallery.tsx` (CMP-16, `'use client'`):
imagen principal en `VehicleRender` dentro de un viewport `relative aspect-[4/3]` (CLS 0; `aspect-[4/3]` no dispara
check:tokens porque `4/3` no lleva unidad) + thumbs `grid-cols-4`. Navegación por **flechas** (botones ChevronLeft/Right
absolutos), **teclado** ←/→ (onKeyDown en el viewport `tabIndex 0`), **swipe** (pointer: mide dx en `onPointerUp` con umbral
40px, **no** hace preventDefault → no bloquea scroll vertical) y **click en thumb**. Transición slide ANM-06 con
`AnimatePresence` custom+direction (translateX ±100% + opacity). **Regla clave de hidratación:** `useReducedMotion()` es
`false` en server y puede ser `true` en client → si el estado `center` de las variantes difiere (transform presente vs
ausente) hay **hydration mismatch**; se evita dejando `center` IDÉNTICO (`{x:0,opacity:1}`) en ambos casos y variando sólo
`enter`/`exit` (reduced → sólo opacidad). Una sola imagen → sin flechas/thumbs. `role="group"` `aria-roledescription="galería"`,
thumb activo `aria-current`, botones con label. `ui/SpecList.tsx` (CMP-18, RSC): `<dl>` con filas Kilometraje/Transmisión/
Año/Marca (icono lucide + `tabular-nums` en km/año) + fila Estado con Badge (CMP-02, texto no sólo color). **Regla a11y (axe
definition-list):** el `<div>` hijo directo del `<dl>` debe contener **sólo** `<dt>` y `<dd>` — el icono va DENTRO del `<dt>`
(no como hermano ni con un div anidado, que dispara "div > div"). `ui/WhatsAppButton.tsx` (CMP-17, `'use client'`): arma
`buildWhatsappUrl` con {modelo}/{id} (TXT-097), variantes **inline** (CTA en la ficha) y **flotante** (`fixed bottom-6 right-6
z-flotante`) que aparece cuando el inline SALE del viewport (`IntersectionObserver`, `!isIntersecting`), entra con Framer
opacity+y (`forceMount`/AnimatePresence) y **pulso ANM-07 por CSS** (`motion-safe:animate-ping` en un anillo `bg-primary/40`
detrás; `motion-reduce:animate-none`). **Decisión de perf:** el pulso arrancó como scale loop de Framer (RAF JS infinito) y
**saturaba la CPU** starveando los screenshot e2e en paralelo → se pasó a `animate-ping` (compositor, sin hilo JS). Dispara
`whatsapp_vehiculo_click {vehiculoId,modelo,origen}` y `vehiculo_view` al montar. Vendido → texto TXT-099 pero SIGUE
enlazando WhatsApp con contexto. `blocks/Related.tsx` (SEC-12): `getRelacionados(v,3)` en VehicleCard, `<section
aria-labelledby>` TXT-099b. `vehiculos/[slug]/page.tsx`: galería `lg:col-span-7` + ficha `lg:col-span-5 lg:sticky lg:top-24`
(inline sale de vista al scrollear a relacionados → flotante). **e2e nuevo** (`e2e/detalle.spec.ts`): `@smoke` cambio de
imagen por teclado/thumb **sin CLS** (boundingBox del viewport igual antes/después) + badge + alt; href inline `wa.me/5215555555555?text=…`
decodificado contiene "Corolla XEI"+"v-001" y NO los literales `{modelo}`/`{id}`; vendido (tucson) badge "Vendido" + CTA
TXT-099 + href; flotante aparece al scrollear (1→2 enlaces con nombre del modelo); `@a11y` flotante bajo reduced-motion sin
errores; relacionados 3 distintos; screenshots detalle+flotante 3bp×2temas (viewport, livianos). **Flakiness de screenshots
resuelta:** los 6 tests de screenshots (hero/featured/catalog/content-sections/detalle/qa-gate/shell) saturaban el server dev
único bajo 3 workers y rozaban el timeout de 30s → `test.slow()` (×3) en cada uno (sin cambiar comportamiento). **Verde
(2 corridas):** lint 0, typecheck 0, check:tokens OK, check:content OK, `test:a11y` 15 passed, `test:e2e:smoke` 43 passed,
`test:e2e` 64 passed. **Cero deps nuevas.** **Checklist visual ok** (detalle {mobile,tablet,desktop}×{dark,light}: galería
con thumbs/flechas, ficha sticky con SpecList+Badge, flotante con ping, relacionados; estados disponible/reservado/vendido).

**Paso 016 completo:** **Catálogo /vehiculos con FilterSidebar por URL** (SEC-09, CMP-15, CMP-04 drawer, ANM-04, TXT-090-093b).
**R5 mitigado (filtros server-first):** el estado de filtros VIVE EN LA URL (searchParams), nunca en client-state — así las
URLs son compartibles/indexables y el server-render las respeta. **Nuevos** (los 3 en whitelist, sin tocar `content/vehiculos.ts`):
`ui/FilterSidebar.tsx` (CMP-15, `'use client'`) exporta `FilterSidebar` (aside sticky desktop `hidden lg:block lg:sticky lg:top-24`)
y `FilterDrawer` (drawer mobile `lg:hidden`); ambos comparten un `FilterControls` interno. Hook `useFilterParams()` →
`{searchParams, commit}`: cada control lee de `useSearchParams` y al cambiar hace `router.replace(pathname+'?'+params,
{scroll:false})` (**replace** no push → no llena historial; **scroll:false** → sin salto), + `trackEvent('filter_apply',{filtro,valor})`.
Grupos como `<fieldset>/<legend>` con **checkboxes reales** asociados a su `<label>`: Marca/Estado/Transmisión (múltiple →
`?marca=a&marca=b`, se serializan con `params.append`), Precio/Año (rango min/max → `?precioMin&precioMax` / `?anioMin&anioMax`).
**RangeGroup**: estado local seeded de la URL + commit en `onBlur`/Enter (no por tecla), `useEffect` re-sincroniza si el param
cambia por fuera (p.ej. Limpiar). **Limpiar filtros** (botón en el sidebar, deshabilitado si no hay filtros): borra los params de
filtro pero **conserva `?orden`**. El `FilterDrawer` reusa el patrón de `MobileMenu` (Radix Dialog directo, no el `Modal`
centrado —que no está en whitelist—: focus trap/Esc/overlay/restaura foco de Radix; entra con spring translateX 100%→0 ANM-04,
`forceMount`+`AnimatePresence` animan la salida; `z-overlay`/`z-modal`). `ui/SortSelect.tsx` (`'use client'`): `<select>` real
cuyo value lee `?orden`, onChange → `router.replace`; opción vacía "Recomendados" quita el param (TXT-092). `ui/ResultsCount.tsx`
(**server component**): `<p role="status" aria-live="polite">` con TXT-091 — PERSISTE entre navegaciones soft (sólo cambia su
texto, no se re-monta) → los lectores anuncian el nuevo total al filtrar. `vehiculos/page.tsx` (RSC) ahora usa estos 4
componentes; parsea searchParams (multi-valor con `toArray`, rangos con `toNumber`), filtra con `filterVehiculos`, layout
sidebar `lg:col-span-3` sticky + grid `lg:col-span-9` 1/2/3 col; vacío TXT-093 con "Limpiar filtros" como **link** (a `/vehiculos`,
distinto del botón del sidebar → los e2e los distinguen por rol). **Microcopy inline** (no en payload TXT, documentado para F2):
legends "Precio"/"Año", labels sr-only de rangos, "Filtros"/"Cerrar filtros"/"Recomendados". **Reglas Playwright aprendidas:**
(1) checkbox controlado por URL → usar `.click()` NO `.check()` (el input se resetea a unchecked hasta que la navegación async

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Graphify

Grafo actualizado al cierre del paso 018 (`graphify . --update --code-only`): **679 nodos, 827 aristas, 79
comunidades** (4 archivos de código re-extraídos — los nuevos/tocados de este paso —, 115 cacheados sin cambios).
Consultable con `graphify query "<pregunta>"` / `graphify explain "<X>"` (también vía MCP `graphify`, `.mcp.json`).

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env.example`
- `.gitignore`
- `.mcp.json`
- `ARQUITECTURA.md`
- `CLAUDE.md`
- `LDD.md`
- `data/leads.jsonl`
- `data/strings.json`
- `design-system/catalogoauto/MASTER.md`
- `e2e/a11y.spec.ts`
- `e2e/catalog.spec.ts`
- `e2e/content-sections.spec.ts`
- `e2e/detalle.spec.ts`
- `e2e/featured.spec.ts`
- `e2e/forms.spec.ts`
- `e2e/helpers.ts`
- `e2e/hero.spec.ts`
- `e2e/home.spec.ts`
- `e2e/qa-gate.spec.ts`
- `e2e/seo.spec.ts`
- `e2e/shell.spec.ts`
- `e2e/smoke.spec.ts`
- `eslint.config.mjs`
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
- `run-local.sh`
- `scripts/check-content.ts`
- `scripts/check-tokens.sh`
- `src/app/(frontend)/error.tsx`
- `src/app/(frontend)/globals.css`
- `src/app/(frontend)/icon.svg`
- `src/app/(frontend)/layout.tsx`
- `src/app/(frontend)/not-found.tsx`
- `src/app/(frontend)/opengraph-image.tsx`
- `src/app/(frontend)/page.tsx`
- `src/app/(frontend)/sitemap.ts`
- `src/app/(frontend)/tokens.css`
- `src/app/robots.ts`
- `src/components/blocks/ContactCta.tsx`
- `src/components/blocks/ContactForm.tsx`
- `src/components/blocks/Differentiators.tsx`
- `src/components/blocks/Faq.tsx`
- `src/components/blocks/FeaturedCatalog.tsx`
- `src/components/blocks/Hero.tsx`
- `src/components/blocks/HowItWorks.tsx`
- `src/components/blocks/Related.tsx`
- `src/components/blocks/Reveal.tsx`
- `src/components/blocks/TasacionForm.tsx`
- `src/components/blocks/Testimonials.tsx`
- `src/components/blocks/TrustBar.tsx`
- `src/components/ui/Accordion.tsx`
- `src/components/ui/Avatar.tsx`
- `src/components/ui/Badge.tsx`
- `src/components/ui/Button.tsx`
- `src/components/ui/Card.tsx`
- `src/components/ui/Counter.tsx`
- `src/components/ui/Field.tsx`
- `src/components/ui/FilterSidebar.tsx`
- `src/components/ui/FooterShell.tsx`
- `src/components/ui/Gallery.tsx`
- `src/components/ui/Icon.tsx`
- `src/components/ui/LeadTracker.tsx`
- `src/components/ui/MobileMenu.tsx`
- `src/components/ui/Modal.tsx`
- `src/components/ui/NavScroll.tsx`
- `src/components/ui/NavShell.tsx`
- `src/components/ui/PriceTag.tsx`
- `src/components/ui/QuickSearch.tsx`
- `src/components/ui/ResultsCount.tsx`
- `src/components/ui/Skeleton.tsx`
- `src/components/ui/SortSelect.tsx`
- `src/components/ui/SpecList.tsx`
- `src/components/ui/Stagger.tsx`
- `src/components/ui/ThemeToggle.tsx`
- `src/components/ui/VehicleCard.tsx`
- `src/components/ui/WhatsAppButton.tsx`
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
- `src/lib/actions/leads.ts`
- `src/lib/analytics.ts`
- `src/lib/assets/Avatar.tsx`
- `src/lib/assets/BrandLogo.tsx`
- `src/lib/assets/HeroAtmosphere.tsx`
- `src/lib/assets/Logo.tsx`
- `src/lib/assets/VehicleRender.tsx`
- `src/lib/assets/seed.ts`
- `src/lib/fonts.ts`
- `src/lib/format.ts`
- `src/lib/motion.ts`
- `src/lib/seo.ts`
- `src/lib/theme-script.ts`
- `src/lib/utils.ts`
- `src/lib/vehiculos.ts`
- `src/lib/whatsapp.ts`
- `tailwind.config.ts`
- `tsconfig.json`
- `tsconfig.tsbuildinfo`
- `validation-report.md`
