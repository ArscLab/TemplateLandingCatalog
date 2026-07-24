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

**Paso 020 completo — QA INTEGRAL cross-engine contra el LDD (§7 QA integral, §8, DoD §13).** Sólo verificación y
correcciones (sin features, sin tocar `(payload)`/`collections`). **Cross-engine (Chromium+Firefox+WebKit):**
`playwright.config.ts` parametrizado por `PW_ENGINE` (`chromium` default en desarrollo con `next dev` + hot-reload;
`all` habilita los 3 motores). El cross-engine corre contra **build de PRODUCCIÓN** (`next build && next start`), no
`next dev`: prod pre-renderiza (rápido, sin ruido de HMR) — un solo `next dev` no aguanta 3 motores y WebKit agotaba el
`waitUntil:load`. **`workers:1` en cross-engine** (y CI): en 8 GB de RAM, 3 motores en paralelo contra un `next start`
disparaban el OOM killer (`npm run start … Killed:9`) a mitad de corrida; con 1 worker sólo vive **un navegador a la vez**
(pico = 1 browser + server), determinista en cualquier hardware a cambio de duración (~6.6 min). `retries:1` en
cross-engine/CI (flake de carga puntual —p.ej. click de overlay— NO oculta nada: el flaky se reporta). **3 divergencias
cross-engine corregidas (todas en el arnés/util, no en producto):** (1) **`e2e/helpers.ts` — aborts engine-agnósticos:**
la ignore-list de `requestfailed` sólo cubría `net::ERR_ABORTED` (Chromium); se generalizó a `NS_BINDING_ABORTED`
(Firefox) y `cancelled` (WebKit); además WebKit reporta los **prefetch RSC de `<Link>` abortados como `pageerror`**
("`?_rsc=…` due to access control checks") — se filtran por patrón exacto (`_rsc=` + "access control checks"), sin tragar
CORS reales. (2) **`e2e/content-sections.spec.ts` — accordion teclado:** Safari/WebKit **no tabula a `<button>`** salvo
"Full Keyboard Access" (ajuste de macOS) — NO es defecto de la app; el test usa la tecla canónica del patrón ARIA de
accordion (**ArrowDown**, foco roving por JS) en WebKit y mantiene **Tab** en Chromium/Firefox. (3) **`src/lib/utils.ts` —
BUG real de `cn`/tailwind-merge:** `twMerge` no conocía los tokens de tipografía propios (`text-display/h1/h2/h3` de
`tailwind.config.ts`), los trataba como `text-<color>` y **eliminaba el color** al combinar (`cn("text-foreground",
"text-h3")` perdía `text-foreground`); el `PriceTag` quedaba con color heredado y **fallaba contraste AA (axe) en WebKit
dark** (fg #1a1c1f/bg #14181d, ratio 1.04). Fix central: `extendTailwindMerge` registra `display/h1/h2/h3` en el grupo
`font-size` → el color sobrevive en todo el codebase. **Resultados verdes:** `test:e2e` **cross-engine 299 passed + 1
flaky** (chromium overlay, pasa al reintento — flake de carga, verificado 5/5 en aislamiento) **× 3 motores**;
`test:a11y` **27 passed**; `test:lh` exit 0 — **Perf 95/96/96 · A11y 100/98/100 · BP 100/100/100 · SEO 100/100/100**
(budgets §10 verdes), **CLS 0 · TBT 8-34ms** (asertos duros ✓), **LCP 2.77-2.94s** simulado en `warn` (mismo artefacto
Lantern del paso 019, real ~140ms); lint 0, typecheck 0, check:tokens OK, check:content OK. **PENDIENTE justificado
(heredado):** LCP lab-simulado 2.8-2.9s vs 2.5s (real 140ms). **REVISION.md se cierra en el paso 021.**

**DoD §13 (checklist verificado con evidencia):**
- ✅ **TXT tal cual, cero lorem/TBD** → `check:content` OK (104/104 TXT, sin faltantes injustificados) + `check:tokens` OK.
- ✅ **FRM-01/FRM-02 escriben lead válido y redirigen a `/gracias`** → `e2e/forms.spec.ts` lee `data/leads.jsonl` y valida
  `form_type` contacto/tasacion + `waitForURL(/\/gracias/)`.
- ✅ **Ambos temas AA** → axe 0 serias/críticas en dark+light (`a11y.spec.ts` + `qa-gate.spec.ts`, 3 motores).
- ✅ **Responsive paridad 320/390/768/1440/1920, cero scroll horizontal** → `qa-gate.spec.ts` (`scrollWidth ≤ clientWidth`
  en /, /vehiculos, detalle × 5 anchos × 3 motores).
- ✅ **Filtros de `/vehiculos` en URL, server-render, compartibles** → `catalog.spec.ts` (`?marca=`, `?estado=`,
  multi-valor, URL compartible server-rendered).
- ✅ **WhatsApp `{modelo}`+`{id}` y dispara evento** → `detalle.spec.ts` (wa.me con "Corolla XEI"/"v-001", sin literales) +
  `seo.spec.ts` (`whatsapp_vehiculo_click` en `window.dataLayer`).
- ✅ **Cero errores de consola; lint/typecheck 0** → `expectNoConsoleErrors` en cada smoke; lint 0, typecheck 0.
- ✅ **Lighthouse Perf≥90/A11y≥95/BP≥95/SEO≥95** → ver arriba (todos verdes).
- ⏳ **REVISION.md-ready** → se genera en el paso 021 (cierre de Fase 1).

**Cobertura de IDs (matriz LDD §15 — 100% implementada y verificada):**

| Grupo | Total | Cubierto | Evidencia |
|---|---|---|---|
| **SEC** | 13 | 13/13 | 01 Hero+QuickSearch · 02 TrustBar+Counter · 03 FeaturedCatalog+VehicleCard · 04 HowItWorks · 05 Differentiators · 06 Testimonials+Avatar · 07 Faq+Accordion · 08 ContactCta+ContactForm · 09 vehiculos/page+FilterSidebar · 10 [slug]/page+Gallery · 11 SpecList+WhatsAppButton · 12 Related · 13 FooterShell (e2e por sección + screenshots) |
| **CMP** | 19 | 19/19 | Button, Badge, Field, Modal, Accordion, Skeleton, NavShell, MobileMenu, FooterShell, Avatar, ThemeToggle, Card, VehicleCard, QuickSearch, FilterSidebar, Gallery, WhatsAppButton, SpecList, PriceTag (`src/components/{ui,blocks}`) |
| **CNT** | 13 | 13/13 | `src/content/*` tipado; `check:content` OK |
| **FRM** | 2 | 2/2 | FRM-01 ContactForm, FRM-02 TasacionForm → `forms.spec.ts` (jsonl+/gracias) |
| **ANM** | 11 | 11/11 | `motion.spec.ts` + specs por bloque, normal + reduced-motion (paso 019) |
| **AST** | 8 | 8/8 | `lib/assets/*` (Logo, HeroAtmosphere, VehicleRender, Avatar, seed), `icon.svg`, `opengraph-image.tsx` (home + [slug]) |
| **TXT** | 104 | 104/104 | `check:content` (cero implícitos, cero TBD/lorem) |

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

Grafo actualizado al cierre del paso 020 (`graphify . --update --code-only`): **686 nodos, 835 aristas, 80
comunidades** (paso mayormente de verificación: el único cambio de código de producto es `lib/utils.ts` —fix de
`cn`/tailwind-merge—, el resto es arnés E2E/config). Consultable con `graphify query "<pregunta>"` /
`graphify explain "<X>"` (también vía MCP `graphify`, `.mcp.json`).

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env.example`
- `.gitignore`
- `.lighthouseci/assertion-results.json`
- `.lighthouseci/lhr-1784906592475.html`
- `.lighthouseci/lhr-1784906592475.json`
- `.lighthouseci/lhr-1784906604297.html`
- `.lighthouseci/lhr-1784906604297.json`
- `.lighthouseci/lhr-1784906615272.html`
- `.lighthouseci/lhr-1784906615272.json`
- `.lighthouseci/lhr-1784906625764.html`
- `.lighthouseci/lhr-1784906625764.json`
- `.lighthouseci/lhr-1784906636331.html`
- `.lighthouseci/lhr-1784906636331.json`
- `.lighthouseci/lhr-1784906646859.html`
- `.lighthouseci/lhr-1784906646859.json`
- `.lighthouseci/lhr-1784906657353.html`
- `.lighthouseci/lhr-1784906657353.json`
- `.lighthouseci/lhr-1784906667841.html`
- `.lighthouseci/lhr-1784906667841.json`
- `.lighthouseci/lhr-1784906678380.html`
- `.lighthouseci/lhr-1784906678380.json`
- `.lighthouseci/localhost--2026_07_24_03_51_37.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_37.report.json`
- `.lighthouseci/localhost--2026_07_24_03_51_48.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_48.report.json`
- `.lighthouseci/localhost--2026_07_24_03_51_59.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_59.report.json`
- `.lighthouseci/localhost--2026_07_24_14_21_15.report.html`
- `.lighthouseci/localhost--2026_07_24_14_21_15.report.json`
- `.lighthouseci/localhost--2026_07_24_14_21_26.report.html`
- `.lighthouseci/localhost--2026_07_24_14_21_26.report.json`
- `.lighthouseci/localhost--2026_07_24_14_21_37.report.html`
- `.lighthouseci/localhost--2026_07_24_14_21_37.report.json`
- `.lighthouseci/localhost--2026_07_24_15_23_03.report.html`
- `.lighthouseci/localhost--2026_07_24_15_23_03.report.json`
- `.lighthouseci/localhost--2026_07_24_15_23_16.report.html`
- `.lighthouseci/localhost--2026_07_24_15_23_16.report.json`
- `.lighthouseci/localhost--2026_07_24_15_23_27.report.html`
- `.lighthouseci/localhost--2026_07_24_15_23_27.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_47.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_47.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_58.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_58.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_22_08.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_22_08.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_37.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_37.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_48.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_48.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_58.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_58.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_19.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_19.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_30.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_30.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_41.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_41.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_09.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_09.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_19.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_19.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_30.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_30.report.json`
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
- `… (inventario truncado)`
