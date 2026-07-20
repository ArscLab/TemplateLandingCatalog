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

Paso 001 completo: proyecto instalable y ejecutable. Sin UI todavía (placeholder en
`src/app/(frontend)/page.tsx` + `layout.tsx` raíz). `npm run dev` responde 200 en `/`;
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

## 6. Pendientes / próximos pasos

(vacío)

## 7. Estado del arnés de pruebas

(sin arnés aún)

## 8. Bitácora

| Fecha | Prompt | Acción |
|---|---|---|
| 2026-07-20 | 001 · setup-versiones-scripts | package.json con 22 deps fijadas exactas + 12 scripts; tsconfig strict (+noUncheckedIndexedAccess/exactOptionalPropertyTypes, paths `@/*`); `src/lib/utils.ts` (`cn`); root layout + page placeholder en `(frontend)`; `.gitignore` (leads/shots); `npm install` ok, dev 200, typecheck 0. |

## Graphify

Grafo de conocimiento (`graphify-out/graph.json`) tras `graphify . --update --code-only`:

| Fecha | Prompt | Nodos | Aristas | Comunidades |
|---|---|---|---|---|
| 2026-07-20 | 001 | 313 | 434 | 20 |

Consultá dependencias con `graphify query "<pregunta>"` / `graphify explain "<X>"` antes de
abrir archivos a ciegas.

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env.example`
- `.gitignore`
- `ARQUITECTURA.md`
- `CLAUDE.md`
- `LDD.md`
- `historial_prompts.md`
- `idea.md`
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
