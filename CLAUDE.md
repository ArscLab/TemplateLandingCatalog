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
`data-theme` en `<html>`, 22 tokens semánticos 1:1 del LDD en `tokens.css`, Tailwind v4
mapeando `var(--token)` a utilidades semánticas, fuente Space Grotesk variable self-hosted
(`next/font/local`, OFL) expuesta como `--font-sans`, y script anti-FOUC bloqueante en
`<head>`. Página temporal en `/` con swatches de los 22 tokens + los 9 tamaños tipográficos
y un toggle de tema (se reemplaza en el paso 08). Verificado: `.bg-primary → var(--primary)`,
`.text-display` 3.5rem/1.05/700, `@font-face` self-hosted, script antes de `<body>`.
`design-system/catalogoauto/MASTER.md` generado por `ui-ux-pro-max`.

Paso 001: proyecto instalable y ejecutable. `npm run dev` responde 200 en `/`;
`npm run typecheck` en 0 errores.

**Dependencias fijadas EXACTAS (sin `^`/`~`):**

| Paquete | Versión | Tipo |
|---|---|---|
| next | 16.2.10 | dep |
| react | 19.2.7 | dep |
| react-dom | 19.2.7 | dep |
| framer-motion | 12.42.2 | dep |
| lucide-react | 1.25.0 | dep |
| zod | 4.4.3 | dep |
| clsx | 2.1.1 | dep |
| tailwind-merge | 3.6.0 | dep |
| typescript | 7.0.2 | devDep |
| @types/react | 19.2.17 | devDep |
| @types/react-dom | 19.2.3 | devDep |
| @types/node | 26.1.1 | devDep |
| tailwindcss | 4.3.3 | devDep |
| @tailwindcss/postcss | 4.3.3 | devDep (añadido en 002) |
| postcss | 8.5.20 | devDep |
| autoprefixer | 10.5.4 | devDep |
| eslint | 10.7.0 | devDep |
| eslint-config-next | 16.2.10 | devDep |
| prettier | 3.9.5 | devDep |
| @playwright/test | 1.61.1 | devDep |
| @axe-core/playwright | 4.12.1 | devDep |
| @lhci/cli | 0.15.1 | devDep |
| tsx | 4.23.1 | devDep |
| @radix-ui/react-slot | 1.3.0 | dep (añadido en 006, único dep nuevo del paso — sólo para `Button asChild`) |

Node local: v22.23.1 (≥ 18.18 ✓). 12 scripts definidos en `package.json` según el
contrato del pipeline (`dev/build/start/lint/typecheck/test:e2e/test:e2e:smoke/
test:a11y/test:lh/check:content/check:tokens`).

## 4. Convenciones y mapeo de IDs del LDD

Mapeo de prefijos de ID del LDD a ubicación física en el árbol de código:

| Prefijo ID | Significado | Ubicación destino |
|---|---|---|
| `SEC-xx` | Sección completa de página | `src/components/blocks/` |
| `CMP-xx` | Componente UI base reutilizable | `src/components/ui/` |
| `CNT-xx` | Dominio de contenido tipado | `src/content/*.ts` |
| `TXT-xx` | String visible al usuario | valor en `src/content` + comentario `// TXT-xx` |
| `RUTA-xx` / páginas | Ruta pública | `src/app/(frontend)/…` |
| `LIB-xx` | Utilidad / Server Action / tipo | `src/lib/` |


- `TXT-094` alt de galería: patrón "Foto de {modelo} {anio}" — cada imagen en vehiculos.ts.galeria[].alt comenta TXT-094 y sigue el patrón.
- `TXT-096` descripción de vehículo: patrón "{modelo} {anio} en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día." — cada vehiculo.descripcion sigue este patrón (levemente variado por unidad, mantiene tono) y comenta TXT-096.

## 5. Decisiones técnicas

- **Versiones**: se fijaron las últimas estables reales del registry (`npm view … version`,
- **Peer dependencies (resueltos)**: `eslint-config-next@16.2.10` declara peers preferentes
- **tsconfig**: Next reconfiguró automáticamente `jsx: "react-jsx"` (runtime automático) y
- **Root layout en `(frontend)`**: el layout raíz (`<html>`/`<body>`) vive en
- SKILLS FALTANTES: ninguna (este paso es de infraestructura, no declara skills de UI).
- **Tailwind v4 (decisión 002)**: `tailwindcss@4` separó el plugin de PostCSS en
- **Tokens sin `hsl()` (decisión 002)**: los valores en `tokens.css` son HEX, no canales HSL,
- **Fuente self-hosted (decisión 002)**: Space Grotesk variable (400–700, OFL) descargada de
- **Anti-FOUC (decisión 002, ajustada)**: `themeScript` (string estático) se renderiza como
- **`npm run lint` roto (pre-existente, no causado por 006)**: `next lint` ya no existe como
- **`_dev/` es carpeta privada de Next (decisión 006)**: prefijo `_` opta la carpeta fuera del

## 6. Notas de diseño y pendientes / próximos pasos

- **Texto de UI no proveniente del guión (paso 003):** el título de FAQ `faqTitulo = "Preguntas frecuentes"`
- ~~El script `check:tokens` aún NO existe~~ **(resuelto paso 07):** `scripts/check-tokens.sh` y
  `scripts/check-content.ts` ya existen y corren verdes.
- **Página dev de assets (paso 005):** `src/app/(frontend)/_dev/assets/page.tsx` vive en carpeta

## 7. Arnés de verificación (paso 07 — crece con cada prompt)

- **Qué cubre hoy:** carga sin errores de consola/red (`@smoke`), accesibilidad axe en `/` dark+light
  (`@a11y`), presencia de strings del LDD en `src/content` (`check:content`), reglas de tokens/seguridad
  por grep (`check:tokens`), y budgets Lighthouse (`test:lh`, se ejecuta en QA 19/21).
- **Cómo crece:** (1) `smoke.spec.ts` tiene una tabla de rutas con flag `ready`; al crear una ruta se
  pone `ready:true` y el test corre solo (prompts 09/10 desbloquean `/vehiculos`, detalle, `/gracias`,
  `/privacidad`, `/terminos`). (2) `check-content.ts` mantiene un mapa `PENDING` con la razón/prompt de
  cada string aún no en content; cuando un prompt agrega el texto, se remueve su ID de `PENDING` (el
  check avisa si un ID `PENDING` ya está presente = "stale"). (3) el helper `shot()` habilita screenshots
  por sección×breakpoint×tema para regresión visual conforme aparezcan las secciones. (4) Firefox/WebKit
  se agregan como projects en Playwright para el QA integral cruzado (prompt 20).
- **Rutas aún skippeadas (5):** `/vehiculos`, `/vehiculos/[slug]`, `/gracias`, `/privacidad`, `/terminos`.

## 8. Decisiones técnicas del paso 07

- **Solo Chromium en el ciclo:** rápido; Firefox/WebKit reservados a QA integral (prompt 20) para no
  triplicar el tiempo de feedback en cada paso.
- **`check:content` como gate honesto, no binario ingenuo:** el método del LDD es búsqueda textual en
  los `.ts` (coarse), por lo que labels de una palabra (Nombre/Año/Modelo/Kilometraje/estados) cuentan
  como presentes al aparecer como nombres de campo o valores enum; el refuerzo contra el render se hace
  en E2E por sección en prompts siguientes. `PENDING` evita falsos rojos sin volverlo un check inútil.
- **`_BoomTmp.tsx` de regresión:** componente client temporal que emitía `console.error` en el navegador
  para probar que el smoke falla; verificado (exit 1) y **eliminado** — no queda en el árbol.
- **SKILLS FALTANTES:** `webapp-testing` no está instalada → patrones Playwright implementados a mano
  (helpers de consola/red/axe/tema/screenshot propios).

## Graphify

- Grafo actualizado en paso 07 (`graphify . --update --code-only`): **475 nodos, 598 aristas, 43 comunidades**
  (8 archivos de código re-extraídos). `graphify-out/` está en `.gitignore`. Nota: `data/strings.json`
  produce 0 nodos (es data, no código) — esperado.

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env.example`
- `.gitignore`
- `.mcp.json`
- `ARQUITECTURA.md`
- `CLAUDE.md`
- `LDD.md`
- `design-system/catalogoauto/MASTER.md`
- `historial_prompts.md`
- `idea.md`
- `next-env.d.ts`
- `package-lock.json`
- `package.json`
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
- `src/app/(frontend)/globals.css`
- `src/app/(frontend)/icon.svg`
- `src/app/(frontend)/layout.tsx`
- `src/app/(frontend)/page.tsx`
- `src/app/(frontend)/tokens.css`
- `src/components/ui/Avatar.tsx`
- `src/components/ui/Badge.tsx`
- `src/components/ui/Button.tsx`
- `src/components/ui/Card.tsx`
- `src/components/ui/Field.tsx`
- `src/components/ui/PriceTag.tsx`
- `src/components/ui/Skeleton.tsx`
- `src/components/ui/ThemeToggle.tsx`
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
- `tailwind.config.ts`
- `tsconfig.json`
- `tsconfig.tsbuildinfo`
- `validation-report.md`
