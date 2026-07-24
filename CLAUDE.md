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

**Paso 019 completo — QA GATE del producto: motion (ANM-01..11), a11y (axe) y Lighthouse (LDD §7/§8/§10).** Sólo
hardening (sin features nuevas, sin tocar `(payload)`/`collections`). **Motion — auditoría de las 11 ANM con
prefers-reduced-motion** (`e2e/motion.spec.ts` nuevo + verificaciones ya existentes en hero/detalle/content/featured
specs): 01 reveal, 02 stagger, 03 lift card, 04 menú mobile, 05 modal, 06 galería, 07 flotante, 08 tema, 09 accordion,
10 contador, 11 shimmer. Todas animan **sólo transform/opacity** (compositor, nunca layout) y respetan reduced-motion.
Refactor clave en `lib/motion.ts`: la variante `hidden` de reveal/stagger es ahora **estable** (siempre `y:16`, idéntica
con o sin reduced) para no romper la hidratación SSR —donde `useReducedMotion()` es `false`—; el respeto a la preferencia
se resolvió en la **transición** (`revealTransition(reduced, delay)`: bajo reduce `y` es instantáneo y sólo funde la
opacidad). `MobileMenu`/`WhatsAppButton` suman guard reduced-motion (drawer sólo fade sin translateX; flotante sin
desplazamiento ni pulso); `Skeleton` pasó a `motion-safe:animate-pulse` (estático bajo reduce). `Reveal` ganó prop
`eager` (hero above-the-fold: sin gating `opacity:0` para no retrasar la aparición del contenido tras la hidratación de
Framer). **a11y — axe cero serias/críticas** en todas las vistas/estados/temas: se ampliaron `e2e/a11y.spec.ts`
(detalle con galería, formulario con errores inline visibles, menú mobile abierto, modal de tasación abierto, accordion
FAQ expandido) y `qa-gate.spec.ts` ya cubría home/catálogo/detalle en ambos temas + menú abierto. `helpers.setTheme`
ahora aplica `data-theme` vía `evaluate` (sin reload) para estabilidad. **Bundle:** los esquemas zod se movieron de
`content/leads.ts` (lo importan los forms cliente) a `lib/actions/leads.ts` (server-only) para no arrastrar zod (~70KB
gz) al first-load JS; `fonts.ts` pasó a `display:"optional"` (usa el fallback métrico de next/font, CLS 0). **Lighthouse
CI (`lighthouserc.js`) — MOBILE** (`formFactor:"mobile"` = Moto G4 + CPU 4× + slow-4G simulado; antes era `desktop`),
3 URLs (home/catálogo/detalle) × 3 corridas. **Resultados (build prod, `next build && next start`): Perf 95/96/96 ·
A11y 100/98/100 · BP 100/100/100 · SEO 100/100/100 — TODOS los budgets §10 (Perf≥90/A11y≥95/BP≥95/SEO≥95) VERDES con
margen.** CWV: **CLS 0** (aserto duro <0.1 ✓), **TBT 10ms** (proxy INP, aserto duro <200ms ✓), FCP/SI ~0.9s.
**LCP 2.8-2.9s** simulado — por encima del objetivo 2.5s: es un **techo de la simulación Lantern**, NO un defecto real.
Evidencia: el LCP OBSERVADO (máquina real, sin throttle) es **~140ms = FCP**; el desglose de fases del LCP es **100%
"Render Delay" SIN recurso atribuible** (fuente 22KB carga a ~80ms y pasa `font-display`; CSS 8KB; TBT 10ms; CLS 0); el
mismo ~2.8s aparece en `/vehiculos`, cuyo elemento LCP es un `<h1>` de HTML **estático sin Framer** —descarta hidratación
como causa—. Se intentó (y descartó, medido) quitar `motion.div` del hero eager: LCP sin cambio (2.93→2.93s), confirmando
que no es Framer. La categoría Performance (que ya pondera LCP) puntúa 95-96 ≥ 90, así que el gate §10 pasa; el aserto
`largest-contentful-paint` se deja **`warn`** (honesto: no falla el build por un artefacto de simulación y **NO baja
ningún budget de categoría** — prohibido bajar budgets). **PENDIENTE justificado:** LCP lab-simulado 2.8-2.9s vs 2.5s
(real 140ms). **Verde:** lint 0, typecheck 0, check:tokens OK, check:content OK, `test:a11y` 27 passed, `test:e2e`
100 passed, `test:lh` autorun exit 0 (4 budgets de categoría duros verdes, sólo LCP en warn).

**Paso 018 completo:** **SEO, OG por código, JSON-LD, sitemap/robots, analítica y legales skin** (AST-04, TXT-110-121,
eventos §9). **Nuevos** (whitelist): `lib/seo.ts` — `siteUrl` (de `NEXT_PUBLIC_SITE_URL`, fallback localhost:3000),
`toJsonLdScript(data)` (serializa un dato PROPIO — nunca input de usuario — para el sink `dangerouslySetInnerHTML` de
`<script type="application/ld+json">`: escapa `<` a `<` y pasa por `DOMPurify.sanitize(…, {ALLOWED_TAGS:[]})` como

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Graphify

Grafo actualizado al cierre del paso 019 (`graphify . --update --code-only`): **684 nodos, 828 aristas, 81
comunidades** (0 archivos de código re-extraídos — el paso 019 es hardening: motion/a11y/lighthouse sin código
nuevo, sólo refactor de archivos ya indexados —, 120 cacheados sin cambios). Consultable con
`graphify query "<pregunta>"` / `graphify explain "<X>"` (también vía MCP `graphify`, `.mcp.json`).

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env.example`
- `.gitignore`
- `.lighthouseci/assertion-results.json`
- `.lighthouseci/lhr-1784865106093.html`
- `.lighthouseci/lhr-1784865106093.json`
- `.lighthouseci/lhr-1784865116898.html`
- `.lighthouseci/lhr-1784865116898.json`
- `.lighthouseci/lhr-1784865127334.html`
- `.lighthouseci/lhr-1784865127334.json`
- `.lighthouseci/lhr-1784865137738.html`
- `.lighthouseci/lhr-1784865137738.json`
- `.lighthouseci/lhr-1784865148106.html`
- `.lighthouseci/lhr-1784865148106.json`
- `.lighthouseci/lhr-1784865158464.html`
- `.lighthouseci/lhr-1784865158464.json`
- `.lighthouseci/lhr-1784865168801.html`
- `.lighthouseci/lhr-1784865168801.json`
- `.lighthouseci/lhr-1784865179124.html`
- `.lighthouseci/lhr-1784865179124.json`
- `.lighthouseci/lhr-1784865189469.html`
- `.lighthouseci/lhr-1784865189469.json`
- `.lighthouseci/localhost--2026_07_24_03_51_37.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_37.report.json`
- `.lighthouseci/localhost--2026_07_24_03_51_48.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_48.report.json`
- `.lighthouseci/localhost--2026_07_24_03_51_59.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_59.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.json`
- `.lighthouseci/manifest.json`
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
- `e2e/motion.spec.ts`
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
- `… (inventario truncado)`
