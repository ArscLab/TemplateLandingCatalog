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
(el anti-FOUC del paso 02 ya fijó el tema; el efecto sólo LEE para sincronizar el ícono);
dispara `trackEvent('theme_toggle',{tema})`. `NavShell.tsx` (CMP-07, RSC): resuelve `nav`/`site`/
`buildWhatsappUrl` en server y delega a la hoja client `NavScroll.tsx` (único límite de cliente
del navbar): `useScrolled(8)` aplica `bg-background/80 backdrop-blur border-b border-border` al
scrollear (transparente arriba), `sticky top-0 z-sticky`, `usePathname` marca `aria-current="page"`
en el link activo (sólo items sin hash), `<nav aria-label="Navegación">` (TXT-140), CTA WhatsApp
(Button asChild `<a>` a wa.me), ThemeToggle y hamburguesa `<md`. `MobileMenu.tsx` (CMP-08, client):
drawer sobre **Radix Dialog** (focus trap + Esc + cierre por overlay los da Radix) animado con
spring de Framer (ANM-04: translateX 100%→0) vía `forceMount`+`AnimatePresence` (anima también la
salida); trigger `aria-label="Abrir menú"` (TXT-138) + `aria-expanded`, `Dialog.Close`
`aria-label="Cerrar menú"` (TXT-139), `Dialog.Title` con Logo, `aria-describedby={undefined}` para
no emitir warning de descripción; links cierran el panel al navegar. `FooterShell.tsx` (CMP-09 /
SEC-13, RSC): `<footer>` 4 columnas (marca+claim TXT-101 / navegación / legal / contacto con
dirección TXT-102, horarios TXT-103, email `mailto`, teléfono `tel`, WhatsApp); barra inferior con
copyright TXT-104 compuesto en render — año por `new Date().getFullYear()` en **server** (sin
mismatch de hidratación) — + links legales. `src/lib/analytics.ts` (`trackEvent`: no-op si no hay
`ANALYTICS_ID` —siempre en cliente, sin `NEXT_PUBLIC_`—; con ID empuja a `dataLayer`). `src/lib/
whatsapp.ts` (`buildWhatsappUrl`: reemplaza `{modelo}`/`{id}`, limpia `(ID )` y espacios sobrantes
para consultas genéricas, `encodeURIComponent`). Aria-labels TXT-137/138/139/140 son inline por
diseño (siguen justificados como PENDING en check-content, sin texto verbatim en content → sin
stale). `page.tsx` temporal: su `<main>` pasó a `<div>` (el landmark `main` ahora lo aporta el
layout; se reemplaza por el Home real en 09). E2E ampliado: `smoke.spec.ts` (cada ruta ready asserta
navbar `aria-label="Navegación"` exact + copyright `© {año}`); nuevo `shell.spec.ts` (@smoke: toggle
persiste tras reload SIN `setTheme` —su addInitScript pisaría localStorage—; menú mobile abre/cierra
por Esc y overlay; screenshots navbar/footer 3bp×2temas). Verde: typecheck 0, check:tokens OK,
check:content OK (71/135, 137-140 justificados), test:e2e:smoke 4 passed/5 skipped, test:a11y 2 passed
(dark+light, 0 serias). Dep nueva: `@radix-ui/react-dialog@1.1.20` (exacta, ver §5). Nota: el script
`npm run lint` (`next lint`) quedó sin efecto desde el setup —`next lint` fue removido en Next 16—;
el gate real de estilo/arquitectura es `check:tokens` (verde).

**Paso 007 completo:** **arnés de verificación** (Playwright + check:content + check:tokens + LHCI).
`playwright.config.ts` (solo Chromium en ciclo; Firefox/WebKit reservados para QA integral 19/20;
baseURL `http://localhost:3000`, `webServer: npm run dev` con `reuseExistingServer:!CI`, `trace:on-first-retry`).
`e2e/helpers.ts`: `BREAKPOINTS` (mobile 390/tablet 768/desktop 1440), `expectNoConsoleErrors(page)`
(colecta console.error + pageerror + requestfailed → `assertClean()`; ignora `net::ERR_ABORTED`),
`setTheme` (localStorage `theme` + reload, verifica `data-theme`), `shot` (`shots/{sec}-{bp}-{tema}.png`
fullPage), `checkA11y` (AxeBuilder wcag2a/2aa/21a/21aa, falla ante serious/critical). `e2e/smoke.spec.ts`
(@smoke: tabla de rutas con flag `ready`; hoy solo `/` activa, las 5 restantes `test.skip` hasta prompts
09/10; cada ruta: status ok + sin errores de consola + screenshot desktop/dark). `e2e/a11y.spec.ts`
(@a11y: axe en `/` en dark y light). `scripts/check-content.ts` (lee `data/strings.json` verbatim del LDD
—135 entradas— y verifica presencia textual en `src/content/*.ts`; matching tolerante a comillas/escapes
y a placeholders `{…}` por fragmentos; `PENDING` justifica 64 IDs aún no en content —forms/SEO/shell/
detalle/errores de prompts futuros, o compuestos en render— y falla solo ante faltantes injustificados).
`scripts/check-tokens.sh` (8 greps: hex en className, arbitrarios con unidad, style inline literal,
font-family fuera de tokens/fonts, secretos NEXT_PUBLIC_, fetch `/api` interno, dangerouslySetInnerHTML
sin sanitizar, Google Fonts CDN; excluye `src/lib/assets/`, `tokens.css`, `globals.css`). `lighthouserc.js`
(budgets §10 perf≥.90/a11y≥.95/bp≥.95/seo≥.95 contra build+start; corre en prompts 19/21).
Verde: typecheck 0, `check:tokens` OK, `check:content` OK (71/135, resto justificado), `test:e2e` 3 passed
/ 5 skipped. Regresión probada: un `console.error` en el navegador rompe el smoke (exit 1) y se revirtió.

**Paso 006 completo:** **librería UI base** (7 canónicos) en `src/components/ui/`, todos RSC
(sin `'use client'`; el único client actual sigue siendo `ThemeToggle.tsx`, preexistente).
`Button.tsx` (CMP-01: variant primary/secondary/ghost, size sm(h-9)/base(h-11)/lg(h-12),
loading con `Loader2` + `aria-busy`, disabled, `asChild` vía `@radix-ui/react-slot` para
renderizar como `<a>`/`Link`; 4 estados con `focus-visible:ring-2` + `active:scale-[0.98]`).
`Badge.tsx` (CMP-02: disponible/reservado/vendido/anuncio/neutro — punto de color aria-hidden
+ texto SIEMPRE, nunca solo color; `vendido` usa `bg-muted text-neutral-status`). `Field.tsx`
(CMP-03: un componente cubre text/tel/email/textarea/checkbox vía prop `type`; error con
`role="alert"` + `aria-invalid` + `aria-describedby` enlazado a hint/error). `Skeleton.tsx`
(CMP-06: variant card/text/image, `animate-pulse bg-muted`, `aria-hidden`). `Avatar.tsx`
(CMP-10: re-export delgado de `src/lib/assets/Avatar` AST-08, sin lógica propia). `Card.tsx`
(CMP-12: + `CardHeader`/`CardBody`/`CardFooter`, `padding` sm(p-4)/base(p-6), `interactive`
→ `hover:shadow-md`). `PriceTag.tsx` (CMP-19: `formatPrecio` + `tabular-nums`,
`aria-label="Precio: …"`). Kitchen-sink en `src/app/(frontend)/_dev/ui/page.tsx` (carpeta
`_dev/` = private folder de Next, NO es una ruta pública ni navegable por HTTP — se verificó
por render estático con `react-dom/server`, no por `curl`/browser). Dependencia nueva:
`@radix-ui/react-slot@1.3.0` (exacta, ver §5). Typecheck 0; grep de tokens limpio (sin hex en
className, sin `style=`, único valor entre corchetes es `scale-[0.98]` — unitless, exigido
por el contrato del paso, no es un valor arbitrario con unidad).

**Paso 005 completo:** **assets por código** (SVG/CSS deterministas, cero raster/stock/CDN — R2 mitigado).
`src/lib/assets/` (todos RSC): `seed.ts` (hashSeed + iniciales compartidos), `Logo.tsx` (AST-01, chevron "V" + wordmark de `site.nombre`, `currentColor`), `HeroAtmosphere.tsx` (AST-02, radial grafito + grid en perspectiva con `var(--border)` + viñeta, `aria-hidden`), `VehicleRender.tsx` (AST-05 CLAVE: 5 siluetas laterales distinguibles sedan/suv/hatchback/pickup/coupe; `color` = DATO por atributo SVG `fill`; sheen metálico AST-06 recortado a la silueta; sombra de contacto + piso `var(--muted)`; `role="img"`+`aria-label`; viewBox 400×300 + width/height intrínsecos → CLS 0; seed varía rayos de llanta), `BrandLogo.tsx` (AST-07, wordmark neutro por seed, inicial en badge), `Avatar.tsx` (AST-08 = CMP-10 base, iniciales + bg de paleta de CLASES fijas por hashSeed).
`src/app/(frontend)/icon.svg` (AST-03, isotipo → favicon de Next). Página dev `src/app/(frontend)/_dev/assets/page.tsx` (verifica todos los generadores). Verificado con render estático (react-dom/server + Playwright) en dark/light: autos legibles y cada carrocería distinguible. Typecheck 0; grep de tokens limpio (hex solo en atributos SVG de dato/pictóricos y en `icon.svg`, nunca en className).

**Paso 004 completo:** modelo CNT-04 vehiculos (12 unidades) + CNT-12 leads (tipo + zod schemas) + helpers de consulta.
`src/content/vehiculos.ts`: type Vehiculo con 12 items (7 destacados; 9 disponibles, 2 reservados, 2 vendidos).
Galerías procedurales (3 items por auto, seed + carrocería + color + alt comentado TXT-094).
`src/content/leads.ts`: type Lead + leadContactoSchema y leadTasacionSchema (zod, para FRM-01/FRM-02 paso 15).
`src/lib/vehiculos.ts`: helpers getAllVehiculos, getVehiculoBySlug, getDestacados, getRelacionados, filterVehiculos, getAllSlugs.
`src/lib/format.ts`: formatPrecio (Intl es-MX, $), formatKm. Typecheck 0.

**Paso 003 completo:** contenido estático tipado en `src/content/` compilado del LDD. 11 módulos
CNT exportan tipo + dato: `site` (global), `nav`, `hero`, `marcas` (8), `stats`, `steps`, 
`features` (4), `testimonials` (3), `faq` (5), `announcement`, `legal`. Cada string visible
comenta su ID `TXT-xxx`. Barrel export en `index.ts`. Verificado: typecheck 0.

Paso 002 completo: **fundación visual** lista. Sistema de theming dual (dark/light) por



| Paquete | Versión | Tipo |
|---|---|---|
| next | 16.2.10 | dep |
| react | 19.2.7 | dep |
| react-dom | 19.2.7 | dep |
| framer-motion | 12.42.2 | dep |
| lucide-react | 1.25.0 | dep |
| zod | 4.4.3 | dep |

## Graphify

Grafo de código actualizado tras el paso 009 (`graphify . --update --code-only`):
**522 nodos, 675 aristas, 43 comunidades** (`graphify-out/graph.json`). Navegá dependencias
con `graphify query "<pregunta>"` / `graphify explain "<X>"`.

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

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
- `src/app/(frontend)/globals.css`
- `src/app/(frontend)/icon.svg`
- `src/app/(frontend)/layout.tsx`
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
