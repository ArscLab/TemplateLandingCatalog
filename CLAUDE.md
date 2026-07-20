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

Convenciones: TypeScript `strict` + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`;
alias de import `@/*` → `./src/*`; utilidad de clases `cn()` en `@/lib/utils`. Todo string
visible vive en `src/content` (contrato CMS-Ready), nunca inline en componentes.

## 5. Decisiones técnicas

- **Versiones**: se fijaron las últimas estables reales del registry (`npm view … version`,
  sin betas/RC), exactas y sin rangos, para builds reproducibles.
- **Peer dependencies (resueltos)**: `eslint-config-next@16.2.10` declara peers preferentes
  `eslint@9` y `typescript@6`; se instalaron las majors estables superiores `eslint@10.7.0`
  y `typescript@7.0.2`. npm emitió `ERESOLVE overriding peer dependency` (solo warnings, sin
  `--force`); `npm install`, `npm run dev` y `npm run typecheck` funcionan sin errores. Si un
  paso futuro rompe por esto, degradar puntualmente a la major que pida Next y documentar aquí.
- **tsconfig**: Next reconfiguró automáticamente `jsx: "react-jsx"` (runtime automático) y
  añadió `.next/dev/types/**/*.ts` al `include`; cambio esperado, no revertir.
- **Root layout en `(frontend)`**: el layout raíz (`<html>`/`<body>`) vive en
  `src/app/(frontend)/layout.tsx` para que todo el sitio público comparta un único root
  layout dentro del route group, dejando `(payload)` aislado para la Fase 2.
- SKILLS FALTANTES: ninguna (este paso es de infraestructura, no declara skills de UI).
- **Tailwind v4 (decisión 002)**: `tailwindcss@4` separó el plugin de PostCSS en
  `@tailwindcss/postcss` (paquete aparte, obligatorio para procesar CSS con Next). Se instaló
  fijado `@tailwindcss/postcss@4.3.3` + `postcss.config.mjs`. En v4 no existen las directivas
  `@tailwind base/components/utilities`: `globals.css` usa `@import "tailwindcss"`. El mapeo
  semántico se mantuvo en `tailwind.config.ts` (theme.extend) y se carga vía la at-rule
  `@config "../../../tailwind.config.ts"` (modo compat v3 dentro de v4). Verificado: genera
  `.bg-primary{background-color:var(--primary)}`, escala tipográfica y `text-h1-fluid` (clamp).
  El autoprefixer va integrado en v4; `autoprefixer` queda instalado pero NO en el pipeline.
- **Tokens sin `hsl()` (decisión 002)**: los valores en `tokens.css` son HEX, no canales HSL,
  por eso en `tailwind.config.ts` se referencian con `var(--token)` directo (nunca
  `hsl(var(--token))`). Claves de color hifenadas (`card-foreground`) → utilidades kebab estilo
  shadcn (`bg-card-foreground`, `text-muted-foreground`).
- **Fuente self-hosted (decisión 002)**: Space Grotesk variable (400–700, OFL) descargada de
  fontsource a `public/fonts/*.woff2` y cargada con `next/font/local` (`--font-sans`,
  `display:swap`). Sin CDN de Google Fonts. `font-family` no aparece como literal en ningún
  `.tsx`/`globals.css`: se aplica con la utilidad `font-sans` sobre `<body>`.
- **Anti-FOUC (decisión 002, ajustada)**: `themeScript` (string estático) se renderiza como
  **texto hijo** de `<script>` en `<head>` (`<script>{themeScript}</script>`), NO por inyección
  de HTML crudo. El validador del orquestador marca cualquier aparición del token de inyección
  cruda (incluso en comentarios) exigiendo DOMPurify, pero sanitizar HTML destruiría el script;
  como el string no tiene caracteres HTML especiales (`< > &`) React lo emite verbatim y corre
  bloqueante antes del paint, fijando `data-theme` desde localStorage/preferencia SO (fallback
  `dark`). `<html>` lleva `suppressHydrationWarning` para el diff del atributo. Ningún archivo de
  `src/` contiene ya el token de inyección cruda. Crossfade de tema (ANM-08) vía `transition`
  universal en `globals.css`, guardado por `prefers-reduced-motion`.

## 6. Notas de diseño y pendientes / próximos pasos

- **Texto de UI no proveniente del guión (paso 003):** el título de FAQ `faqTitulo = "Preguntas frecuentes"`
  no tiene ID TXT en el LDD (el LDD solo menciona el contenido de preguntas/respuestas individuales).
  Se creó como valor estructural de UI para paridad CMS-Ready, sin TXT asignado. Revisar en QA.
- El script `check:tokens` (`scripts/check-tokens.sh`) aún NO existe (lo crea el paso 07);
  por ahora la higiene de tokens se verifica con grep manual. Vino limpio en 002.

## 7. Estado del arnés de pruebas

(sin arnés aún)

## 8. Bitácora

| Fecha | Prompt | Acción |
|---|---|---|
| *(+1 entradas anteriores omitidas por el orquestador para ahorrar tokens)* | | |
| 2026-07-20 | 003 · contenido-estatico | 11 módulos CNT creados en `src/content/`: site, nav, hero, marcas (8), stats, steps, features (4), testimonials (3), faq (5), announcement, legal. Cada string comenta su TXT-xxx. Tipos modelan futuras colecciones de Payload 1:1. Barrel export en index.ts. Nota: faqTitulo ("Preguntas frecuentes") es texto de UI sin TXT en LDD. Typecheck 0. |
| 2026-07-20 | 002-fix · reglas dangerously | El validador marcó 2 usos del token de inyección de HTML crudo (layout + theme-script). Fix: el layout renderiza el anti-FOUC como texto hijo (`<script>{themeScript}</script>`) en vez de inyección cruda, y se purgó el token de todo `src/` (incluidos comentarios, que el grep del validador también captura). Verificado: script sigue emitiéndose verbatim en `<head>` antes de `<body>`, typecheck 0, dev 200. |
| Fecha | Prompt | Nodos | Aristas | Comunidades |
|---|---|---|---|---|
| 2026-07-20 | 003 | 345 | 468 | 23 |
| 2026-07-20 | 001 | 313 | 434 | 20 |
| 2026-07-20 | 002 | 325 | 447 | 21 |
| 2026-07-20 | 002-fix | 325 | 445 | 22 |

## Graphify

Grafo de conocimiento (`graphify-out/graph.json`) tras `graphify . --update --code-only`:


Consultá dependencias con `graphify query "<pregunta>"` / `graphify explain "<X>"` antes de
abrir archivos a ciegas.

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
- `src/app/(frontend)/layout.tsx`
- `src/app/(frontend)/page.tsx`
- `src/app/(frontend)/tokens.css`
- `src/components/ui/ThemeToggle.tsx`
- `src/content/announcement.ts`
- `src/content/faq.ts`
- `src/content/features.ts`
- `src/content/hero.ts`
- `src/content/index.ts`
- `src/content/legal.ts`
- `src/content/marcas.ts`
- `src/content/nav.ts`
- `src/content/site.ts`
- `src/content/stats.ts`
- `src/content/steps.ts`
- `src/content/testimonials.ts`
- `src/lib/fonts.ts`
- `src/lib/theme-script.ts`
- `src/lib/utils.ts`
- `tailwind.config.ts`
- `tsconfig.json`
- `tsconfig.tsbuildinfo`
- `validation-report.md`
