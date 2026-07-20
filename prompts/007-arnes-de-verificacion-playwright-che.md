Prompt 07/21 — Arnés de verificación: Playwright + check:content + check:tokens (smoke)  [CAPACIDAD: ALTO]

CONTEXTO
- Existen tokens, content, assets, UI base (02-06). Ahora se construye el arnés que convierte cada criterio en evidencia. Crece con cada prompt siguiente.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: webapp-testing si está (patrones Playwright); si no, SKILL FALTANTE + implementación manual.

PRECONDICIÓN
- lint + typecheck 0, dev levanta.

OBJETIVO
- Playwright configurado (Chromium en ciclo; Firefox/WebKit reservados para QA integral); helper de screenshots por sección×breakpoint×tema; test smoke que falla ante error de consola o request fallida; axe integrado; check:content (strings.json ⇄ src/content); check:tokens (greps). Lighthouse CI configurado (corre en prompts de QA).

PLAN DE ARCHIVOS
- playwright.config.ts — projects: chromium. baseURL http://localhost:3000. webServer: `npm run dev` (o build+start para test:lh). Viewports gestionados por helper. use.trace on-first-retry.
- e2e/helpers.ts:
    export const BREAKPOINTS = [{name:"mobile",w:390,h:844},{name:"tablet",w:768,h:1024},{name:"desktop",w:1440,h:900}];
    export async function expectNoConsoleErrors(page) — colecta console 'error' y pageerror y requestfailed; función para assert al final.
    export async function shot(page, seccion, bp, tema) — screenshot a shots/{seccion}-{bp}-{tema}.png.
    export async function setTheme(page, tema) — evalúa localStorage.setItem('theme',tema) + reload o click al toggle.
    export async function checkA11y(page) — new AxeBuilder({page}).analyze(); assert cero violations serias/críticas.
- e2e/smoke.spec.ts (@smoke) — carga /, /vehiculos, /vehiculos/toyota-corolla-2021, /gracias, /privacidad, /terminos; para cada una: status ok, sin errores de consola, screenshot desktop dark. (Las rutas que aún no existen se agregan a medida; por ahora al menos / responde. Marcá con test.skip las no creadas y desmarcalas en prompts 09/10.)
- e2e/a11y.spec.ts (@a11y) — axe en / en ambos temas (cuando haya contenido).
- scripts/check-content.ts — lee LDD strings.json (copialo a repo: data/strings.json exportado del LDD §Apéndice) y verifica que cada texto exista en algún archivo de src/content (lectura de los .ts como texto). Falla listando faltantes. (El match contra render se refuerza en E2E por sección en prompts siguientes.)
- data/strings.json — pegá el array strings.json COMPLETO del LDD (104+ entradas del Apéndice machine-readable).
- scripts/check-tokens.sh — greps que fallan (exit 1) si encuentran:
    * hex en className: grep -rEn "className=.*#[0-9a-fA-F]{3,6}" src/
    * valores arbitrarios con unidad: grep -rEn "(w|h|p|m|gap|text|rounded|top|left|right|bottom)-\[[0-9.]+(px|rem|em|vh|vw)\]" src/
    * style inline con literal: grep -rEn "style=\{\{" src/  (revisar manualmente; permitir solo var(--token) o dato dinámico)
    * font-family fuera de tokens/fonts: grep -rEn "font-family" src/ (excepto tokens.css/fonts)
    * NEXT_PUBLIC_ en secretos, fetch('/api/…') interno, dangerouslySetInnerHTML sin sanitizar (excepto themeScript constante), Google Fonts CDN (grep "fonts.googleapis").
  Excluí src/lib/assets (los SVG usan hex de dato en atributos, no className) y tokens.css.
- lighthouserc.js — assert budgets §10: perf≥0.90, a11y≥0.95, best-practices≥0.95, seo≥0.95; contra build+start. (Corre en prompts 19/21.)

INSTRUCCIONES
1. Instalá navegadores: `npx playwright install --with-deps chromium` (firefox/webkit en QA integral).
2. Escribí playwright.config, helpers, smoke, a11y.
3. Pegá data/strings.json (verbatim del LDD) y escribí check-content.ts.
4. Escribí check-tokens.sh y hacelo ejecutable.
5. Corré: `npm run check:tokens` (verde), `npm run check:content` (verde o lista honesta de faltantes — a esta altura vehículos/legales deben existir), `npm run test:e2e:smoke` (verde para las rutas existentes).
6. Verificá que un error de consola intencional hace fallar el smoke (probá y revertí).

QUÉ NO HACER
- Lista blanca: playwright.config.ts, e2e/{helpers,smoke,a11y}.spec.ts|.ts, scripts/check-content.ts, scripts/check-tokens.sh, data/strings.json, lighthouserc.js, (ajuste) package.json si falta algún script.
- PROHIBIDO: tests que no asserten nada, silenciar errores de consola, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- `npm run test:e2e:smoke` verde; `npm run check:tokens` verde; `npm run check:content` verde (o faltantes justificados).
- Un console.error de prueba rompe el smoke (verificado y revertido).
- CLAUDE.md §7 (arnés: qué cubre, cómo crece), §8. Commit: `git commit -m "Step 007: arnes-smoke"`.

RUNBOOK
- Playwright no arranca dev → configurá webServer.command y reuseExistingServer:!process.env.CI.
- axe falla por contraste en _dev → excluí páginas _dev del a11y o arreglá; el objetivo real es el sitio.
- check-content marca faltantes reales → agregá el texto al CNT correcto (no toques strings.json).
- grep de tokens falso positivo en assets → ajustá exclusiones (src/lib/assets, tokens.css).
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- smoke+tokens+content verdes; regresión de consola probada. CLAUDE.md §7 actualizado. Commit exacto. Reporte honesto (rutas aún skippeadas listadas).
