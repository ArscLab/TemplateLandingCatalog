# Secuencia de prompts de ejecución — Blueprint 1: Sistema para Autolotes (CatálogoAuto / Vértice Automotores)

**Fase 1 · Frontend · Next.js App Router + TS strict + Tailwind + shadcn/Radix + Framer Motion · destino: gate de revisión humana**

---

## 1. Resumen de arquitectura técnica aplicada a este LDD

**Stack fijado (prompt 01, versiones estables reales verificadas con `npm view`):** Next.js (App Router, RSC), React, TypeScript strict, Tailwind CSS, shadcn/ui + Radix primitives, Framer Motion, lucide-react, zod. Testing: Playwright, `@axe-core/playwright`, Lighthouse CI. Sin betas/RC.

**Estructura fina dentro del scaffold existente:**

```
src/
  app/(frontend)/
    layout.tsx            # RSC: NavShell + FooterShell + providers + fuente + script anti-FOUC
    page.tsx              # Home: SEC-01..08 + SEC-13
    error.tsx             # client, TXT-100
    not-found.tsx         # 404, TXT-105/106/100b
    vehiculos/
      page.tsx            # SEC-09 catálogo + filtros por searchParams (RSC)
      [slug]/page.tsx     # SEC-10/11/12 detalle
    gracias/page.tsx      # TXT-107/108/109
    privacidad/page.tsx   # CNT-13.privacidad
    terminos/page.tsx     # CNT-13.terminos
    sitemap.ts robots.ts opengraph-image.tsx
  components/
    ui/      # CMP-01..12 canónicos + CMP-19 PriceTag, CMP-18 SpecList
    blocks/  # una sección = un archivo: Hero, TrustBar, FeaturedCatalog, HowItWorks,
             # Differentiators, Testimonials, Faq, ContactCta, CatalogHeader, Gallery, VehicleSheet, Related, Footer
  content/   # CNT-01..13 (.ts con tipo + dato)
  lib/
    actions/leads.ts   # 'use server' submitContacto/submitTasacion + appendLead
    analytics.ts       # trackEvent no-op si sin ANALYTICS_ID
    vehiculos.ts       # helpers: getBySlug, filter(searchParams), related, featured
    whatsapp.ts        # buildWhatsappUrl(site, modelo, id)
    format.ts          # formatPrecio, formatKm
    utils.ts           # cn()
    assets/            # generadores SVG: logo, atmósfera, render vehículo, avatar
e2e/                   # specs Playwright + helpers
shots/                 # screenshots por sección/breakpoint/tema
data/leads.jsonl       # runtime (gitignored)
design-system/MASTER.md
```

**Convenciones de mapeo de IDs del LDD:**
- `SEC-xx` → un componente en `src/components/blocks/` (ej. `SEC-03` → `FeaturedCatalog.tsx`). Comentario `// SEC-03` en el head del archivo.
- `CMP-xx` → `src/components/ui/<Nombre>.tsx`. Comentario `// CMP-13 VehicleCard`.
- `CNT-xx` → `src/content/<nombre>.ts` exportando `type` + `const`. Comentario `// CNT-04`.
- `FRM-xx` → Server Action en `src/lib/actions/leads.ts` + bloque de formulario.
- `ANM-xx` → variantes de motion en `src/lib/motion.ts` (presets spring) reusadas por componentes.
- `AST-xx` → generador en `src/lib/assets/`.
- `TXT-xxx` → string verbatim en su `CNT`, con comentario `// TXT-002` junto al valor.

**Comandos (definidos en `package.json`, prompt 01/07):**
`npm run dev` · `build` · `start` · `lint` · `typecheck` (`tsc --noEmit`) · `test:e2e` · `test:e2e:smoke` · `test:a11y` · `test:lh` · `check:content` · `check:tokens`.

**Arnés de verificación (prompt 07, crece por prompt):** Playwright (falla ante error de consola / request fallida; asserts por `TXT`; screenshots por sección×breakpoint×tema en `shots/`), axe-core integrado, Lighthouse CI contra `next build && next start` con budgets del §10, `check:content` (compara `strings.json` ⇄ `src/content` ⇄ render), `check:tokens` (greps espejo de los validadores del orquestador). Breakpoints canónicos: 390/768/1440.

**Theming dual sin FOUC:** `tokens.css` con hex SOLO bajo `[data-theme="light"|"dark"]`; `tailwind.config` mapea colores semánticos a `var(--token)`. Script inline bloqueante en `<head>` resuelve `data-theme` desde `localStorage`/`prefers-color-scheme` antes del paint. `ThemeToggle` es hoja client con persistencia.

**Server-First:** páginas y bloques son RSC; `'use client'` solo en hojas (`ThemeToggle`, `MobileMenu`, `QuickSearch`, `FilterSidebar`, `Gallery`, contador de stats, `WhatsAppButton` flotante, listener de scroll del navbar). Filtros = `searchParams` en la URL, leídos en el server. Formularios = Server Actions → `data/leads.jsonl` → `/gracias`.

**Git y calidad como gate:** un commit por prompt con mensaje `Step NNN: <slug>`. ESLint + `tsc --noEmit` strict en cero por paso. `check:tokens` corre ANTES de reportar. Cada prompt actualiza `CLAUDE.md`.

**Skills (jerarquía LDD → `design-system/MASTER.md` → skills):** `arquitectura-headless`, `design-engineer-motion`, `guardian-espacial-tipografico`, `ui-ux-pro-max`. Fallback honesto: si falta una skill, registrar `SKILL FALTANTE` en `CLAUDE.md` y proceder con implementación manual.

---

## 2. Tabla de la secuencia completa

| # | Nombre | Fase | IDs cubiertos | Cap. | Qué se ve/prueba |
|---|---|---|---|---|---|
| 01 | Setup, versiones fijadas, git, CLAUDE.md | Esqueleto | (infra) config.json | ALTO | `npm run dev` levanta; versiones exactas; scripts definidos |
| 02 | Fundación visual: tokens dual, Tailwind, fuente, anti-FOUC | Esqueleto | tokens.json, ANM-08, AST-06, R3 | ALTO | Ambos temas conmutan sin flash; `design-system/MASTER.md` |
| 03 | Content estáticos (globals/colecciones) | Esqueleto | CNT-01,02,03,05,06,07,08,09,10,11,13 · TXT (mayoría) | BÁSICO | `check:content` compila; tipos exportados |
| 04 | Content vehículos + helpers de datos | Esqueleto | CNT-04, CNT-12(shape) · TXT-094/096/097 | BÁSICO | 12 vehículos tipados; getBySlug/filter/related |
| 05 | Assets por código (logo, atmósfera, render, avatar) | Esqueleto | AST-01,02,03,05,07,08 · R2 | ALTO | SVGs deterministas visibles en página de prueba |
| 06 | Librería UI base | Esqueleto | CMP-01,02,03,06,10,12,19 | ESTÁNDAR | Kitchen-sink de componentes en `/`-dev |
| 07 | Arnés Playwright + check:content + check:tokens (smoke) | Esqueleto | (arnés) | ALTO | `test:e2e:smoke`, `check:tokens`, `check:content` en verde |
| 08 | Shell: NavShell, MobileMenu, FooterShell, ThemeToggle, layout | Esqueleto | CMP-07,08,09,11 · SEC-13 · TXT-007/130-140/101-104 | ALTO | Navbar sticky, menú mobile, footer, toggle persistente |
| 09 | Todas las secciones home (estructural) | Esqueleto | SEC-01..08 (estruct.) | ESTÁNDAR | Home navegable en 3 breakpoints con contenido real |
| 10 | Rutas catálogo y detalle (estructural) | Esqueleto | SEC-09,10,11,12 (estruct.), rutas | ESTÁNDAR | `/vehiculos` y `/vehiculos/[slug]` navegables |
| 11 | **QA GATE esqueleto** | Gate | (regresión) | ALTO | Smoke+a11y+tokens+content verdes en 3 bp / 2 temas |
| 12 | Hero + QuickSearch (skin final) | Skin | SEC-01, CMP-14, ANM-01 · TXT-001-009b | ALTO | Hero cinematográfico; buscador → URL; `search_submit` |
| 13 | Catálogo destacado + VehicleCard + stats | Skin | SEC-02,03, CMP-13, ANM-02/03/10 · TXT-010-022 | ALTO | Grid de cards con lift; contador anima |
| 14 | Cómo funciona + Diferenciales + Testimonios + FAQ | Skin | SEC-04,05,06,07, CMP-05, ANM-09 · TXT-030-069 | ESTÁNDAR | 4 secciones pulidas; accordion accesible |
| 15 | Formularios end-to-end + gracias | Skin | SEC-08, FRM-01/02, CNT-12, CMP-03/04 · TXT-070-089e/107-109 | ALTO | Lead escrito en jsonl; redirect a gracias |
| 16 | Catálogo `/vehiculos` + FilterSidebar | Skin | SEC-09, CMP-15, ANM-04 · TXT-090-093b | ALTO | Filtros en URL, server-render, contador |
| 17 | Detalle: Gallery + SpecList + WhatsApp + relacionados | Skin | SEC-10,11,12, CMP-16,17,18, ANM-06/07 · TXT-094-099h | ALTO | Galería accesible; WhatsApp con {modelo}/{id} |
| 18 | SEO, OG, JSON-LD, sitemap, legales, 404, analítica | Skin | AST-04, meta TXT-110-121, CNT-13 render · eventos | ESTÁNDAR | Metadatos, OG por código, sitemap, JSON-LD |
| 19 | **QA GATE producto: animaciones, a11y, Lighthouse** | Gate | ANM-01..11, budgets §10 | ALTO | reduced-motion, axe 0, budgets cumplidos |
| 20 | **QA integral cross-engine** (penúltimo) | Cierre | DoD §13 completo | ALTO | Chromium+Firefox+WebKit; DoD punto por punto |
| 21 | **Build de producción + cierre de Fase 1** (último) | Cierre | build, README, REVISION.md | ALTO | `next build && next start` + suite; entregable al gate |

Esqueleto navegable completo en prompts 01-10 (gate 11). Skin y profundidad 12-18. Gates 11 y 19. Penúltimo (20) = QA integral. Último (21) = build + cierre.

---

## 3. Matriz de cobertura (cada ID → prompt(s))

**SEC:** 01→09,12 · 02→09,13 · 03→09,13 · 04→09,14 · 05→09,14 · 06→09,14 · 07→09,14 · 08→09,15 · 09→10,16 · 10→10,17 · 11→10,17 · 12→10,17 · 13→08.

**CMP:** 01→06 · 02→06 · 03→06,15 · 04→06,16 · 05→14 · 06→06 · 07→08 · 08→08 · 09→08 · 10→06 · 11→08 · 12→06 · 13→13 · 14→12 · 15→16 · 16→17 · 17→17 · 18→17 · 19→06,13.

**CNT:** 01→03 · 02→03 · 03→03 · 04→04 · 05→03 · 06→03 · 07→03 · 08→03 · 09→03 · 10→03 · 11→03 · 12→04(shape),15 · 13→03,18.

**FRM:** 01→15 · 02→15.

**ANM:** 01→12 · 02→13 · 03→13 · 04→16 · 05→16 · 06→17 · 07→17 · 08→02 · 09→14 · 10→13 · 11→06.

**AST:** 01→05 · 02→05,12 · 03→05,18 · 04→18 · 05→05 · 06→02 · 07→05 · 08→05.

**TXT (por grupo):** 001-009b→12 · 010-022→13 · 030-069→14 · 070-089e→15 · 090-093b→16 · 094-099h→17 · 100/100b/105/106→18 · 101-104→08 · 107-109→15 · 110-121→18 · 130-140→08 · 150-153→03(dato)/18(render) · 160-161→(marketplace, no renderizado en F1; documentado en `CLAUDE.md`).

Ningún ID sin prompt. `TXT-160/161` son copys de marketplace (venta del template), no forman parte del render del sitio; se conservan en un comentario de `CLAUDE.md` §5 para Fase 2.

---

## 4. Prompts completos

> Cada prompt es autónomo: contiene sus datos verbatim. Se pegan en orden, uno por sesión de Claude Code.

---

```text
Prompt 01/21 — Setup, versiones fijadas, git y CLAUDE.md base  [CAPACIDAD: ALTO]

CONTEXTO
- El proyecto YA tiene scaffold (src/app/(frontend), src/components/ui|blocks, src/lib, src/content, e2e/, shots/, ARQUITECTURA.md, CLAUDE.md semilla, .gitignore, .env.example). NO recrees esa estructura.
- Leé CLAUDE.md y ARQUITECTURA.md completos antes de tocar nada.
- Si existe graphify-out/, usá `graphify query "estructura del scaffold"` en vez de abrir archivos a ciegas.
- Skills de este paso: ninguna de UI (paso de infraestructura). Si alguna skill declarada no está instalada, registrá "SKILL FALTANTE: <nombre>" en CLAUDE.md §5.

PRECONDICIÓN
- Es el primer prompt: no hay smoke aún. Verificá que `node -v` ≥ 18.18 y que existe package.json (si no, `npm init -y` respetando el scaffold).

OBJETIVO
- Dejar el proyecto instalable y ejecutable con TODAS las dependencias y scripts fijados a versiones estables reales. No se construye UI todavía.

PASO A PASO
1. Verificá últimas versiones ESTABLES reales (NO betas/RC) y fijalas EXACTAS (sin ^ ni ~):
   npm view next version ; npm view react version ; npm view react-dom version ; npm view typescript version ; npm view tailwindcss version ; npm view framer-motion version ; npm view lucide-react version ; npm view zod version ; npm view @playwright/test version ; npm view @axe-core/playwright version ; npm view @lhci/cli version ; npm view eslint version ; npm view prettier version
2. Escribí package.json con esas versiones exactas en dependencies/devDependencies. Dependencies: next, react, react-dom, framer-motion, lucide-react, zod, clsx, tailwind-merge. devDependencies: typescript, @types/react, @types/node, @types/react-dom, tailwindcss, postcss, autoprefixer, eslint, eslint-config-next, prettier, @playwright/test, @axe-core/playwright, @lhci/cli.
3. Definí en package.json el bloque "scripts" EXACTO:
   "dev":"next dev", "build":"next build", "start":"next start",
   "lint":"next lint", "typecheck":"tsc --noEmit",
   "test:e2e":"playwright test", "test:e2e:smoke":"playwright test --grep @smoke",
   "test:a11y":"playwright test --grep @a11y", "test:lh":"lhci autorun",
   "check:content":"tsx scripts/check-content.ts", "check:tokens":"bash scripts/check-tokens.sh"
   (si `tsx` no está, agregalo a devDependencies fijado).
4. `npm install`. Si un peer falla, resolvé con la versión estable compatible y documentá la decisión.
5. Confirmá tsconfig.json en strict:true (más noUncheckedIndexedAccess:true, exactOptionalPropertyTypes:true si el scaffold no los trae) y paths "@/*":["./src/*"].
6. Creá src/lib/utils.ts con cn():
     import { clsx, type ClassValue } from "clsx"; import { twMerge } from "tailwind-merge";
     export function cn(...i: ClassValue[]) { return twMerge(clsx(i)); }
7. Verificá que `npm run dev` levanta en :3000 sin error (una page.tsx mínima si el scaffold no la trae, respetando (frontend)). `npm run typecheck` en cero.
8. Actualizá CLAUDE.md §3 (dependencias y versiones exactas en una tabla), §4 (convenciones de mapeo de IDs: SEC→blocks, CMP→ui, CNT→content, ver plantilla), §5 (decisión de versiones), §8 bitácora.
9. Configurá git: confirmá .gitignore incluye node_modules, .next, data/leads.jsonl, shots/*.png (excepto baseline si aplica), graphify-out/ si corresponde. Commit.

QUÉ NO HACER
- Lista blanca de archivos: package.json, tsconfig.json, src/lib/utils.ts, CLAUDE.md, (opcional) src/app/(frontend)/page.tsx placeholder.
- PROHIBIDO: instalar Payload, crear (payload) o src/collections, tocar bases de datos, usar betas/RC, agregar dependencias fuera de la lista, usar Google Fonts CDN.

CRITERIO DE ACEPTACIÓN (mecánico)
- `npm install` sin errores. `npm run dev` responde 200 en /. `npm run typecheck` → 0 errores.
- package.json con versiones exactas (sin ^/~) y los 12 scripts.
- CLAUDE.md actualizado. Commit hecho: `git commit -m "Step 001: setup-versiones-scripts"`.

RUNBOOK
- Peer dependency conflict → usá la major estable que pida Next; documentá en CLAUDE.md §5. No uses --force salvo último recurso documentado.
- `tsx` no encontrado en scripts → agregalo a devDependencies fijado y reinstalá.
- Puerto 3000 ocupado → `next dev -p 3001` solo para verificar; revertí.
- ANTI-THRASHING: máx 3 intentos por fallo; luego PENDIENTE CRÍTICO en CLAUDE.md y stop.

AUTOVALIDACIÓN Y CIERRE
- typecheck en cero, dev levanta. Completá CLAUDE.md (§3/§4/§5/§8). Commit con el mensaje exacto. Reporte breve honesto (versiones fijadas + cualquier PENDIENTE).
```

---

```text
Prompt 02/21 — Fundación visual: tokens dual, Tailwind, fuente self-hosted, anti-FOUC  [CAPACIDAD: ALTO]

CONTEXTO
- Existe el proyecto instalado (prompt 01). No hay tokens ni fuente aún.
- Leé CLAUDE.md + ARQUITECTURA.md. Consultá graphify si está.
- Skills de este paso:
  * guardian-espacial-tipografico (tokens, escala 4/8, jerarquía tipográfica, dual-theme).
  * arquitectura-headless (Tailwind exclusivo, sin CSS custom con literales).
  * ui-ux-pro-max — FUNDACIÓN VISUAL: ejecutá
    `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "automotriz premium oscuro metálico grafito autolote confiable" --design-system --persist -p "CatalogoAuto"`
    Esto crea design-system/MASTER.md que los prompts de UI posteriores leen. Si el script no existe, registrá SKILL FALTANTE y creá design-system/MASTER.md a mano con: paleta Grafito, Space Grotesk, principios (fondo no compite con el vehículo, un solo acento, estado siempre visible).

PRECONDICIÓN
- `npm run dev` levanta y `npm run typecheck` en cero. Si no, corregí primero.

OBJETIVO
- tokens.css con AMBOS temas 1:1 del LDD; tailwind.config mapeando semánticos; Space Grotesk self-hosted; ThemeProvider + script anti-FOUC; verificación de que ambos temas conmutan sin flash. Cubre tokens.json, ANM-08 (crossfade CSS), AST-06 (textura metálica), riesgo R3.

PAYLOAD DE DATOS (valores EXACTOS — hex SOLO en tokens.css bajo [data-theme])
DARK ([data-theme="dark"]):
--background:#0B0D10; --foreground:#F4F6F8; --card:#14181D; --card-foreground:#F4F6F8;
--popover:#14181D; --popover-foreground:#F4F6F8; --muted:#1C2126; --muted-foreground:#A2ACB6;
--primary:#FF6A2B; --primary-foreground:#0B0D10; --secondary:#222831; --secondary-foreground:#F4F6F8;
--accent:#C7CDD4; --accent-foreground:#0B0D10; --border:#2A313A; --input:#2A313A; --ring:#FF6A2B;
--destructive:#F26D6D; --destructive-foreground:#0B0D10; --success:#3CCB7F; --warning:#F5A623; --neutral-status:#8A94A0;
LIGHT ([data-theme="light"]):
--background:#F7F8FA; --foreground:#0B0D10; --card:#FFFFFF; --card-foreground:#0B0D10;
--popover:#FFFFFF; --popover-foreground:#0B0D10; --muted:#EDEFF2; --muted-foreground:#55606C;
--primary:#C6440F; --primary-foreground:#FFFFFF; --secondary:#E6E9ED; --secondary-foreground:#0B0D10;
--accent:#3A424C; --accent-foreground:#FFFFFF; --border:#D9DEE4; --input:#D9DEE4; --ring:#C6440F;
--destructive:#C62828; --destructive-foreground:#FFFFFF; --success:#0E7A46; --warning:#8A5A00; --neutral-status:#5A636E;
RADIOS (ambos temas, :root): --radius-sm:0.375rem; --radius:0.75rem; --radius-lg:1rem; --radius-full:9999px;
SOMBRAS (:root, más opacidad en dark): --shadow-sm, --shadow-md, --shadow-lg (negras, baja opacidad, difusas).
Z-INDEX (:root): --z-base:0; --z-sticky:20; --z-flotante:30; --z-overlay:40; --z-modal:50; --z-toast:60;
MOTION (:root): --dur-fast:150ms; --dur-base:250ms; --dur-slow:400ms; --ease-standard:cubic-bezier(0.2,0,0,1);
ESCALA TIPOGRÁFICA (fontSize en tailwind.config, rem/line-height/weight):
display 3.5rem/1.05/700 · h1 2.5rem/1.1/700 · h2 2rem/1.15/600 · h3 1.5rem/1.2/600 · lg 1.25rem/1.4/500 · base 1rem/1.6/400 · sm 0.875rem/1.5/400 · xs 0.75rem/1.4/500.
H1 fluido: clamp(2rem, 5vw, 3.5rem).
BREAKPOINTS: sm 640, md 768, lg 1024, xl 1280, 2xl 1440.
FUENTE: Space Grotesk variable (400/500/600/700), OFL, self-hosted vía next/font/local, expuesta como --font-sans. font-family SOLO en fonts.css/tokens.

PLAN DE ARCHIVOS
- src/app/(frontend)/tokens.css  — [data-theme="dark"] {...}, [data-theme="light"] {...}, :root para radios/sombras/z/motion.
- src/app/(frontend)/globals.css  — @tailwind base/components/utilities; import tokens.css; body { background-color: hsl? -> usar var(--background); color: var(--foreground); font-family: var(--font-sans) }. Transición de color para ANM-08: * { transition: background-color var(--dur-base), border-color var(--dur-base), color var(--dur-base) } guardado por @media (prefers-reduced-motion: reduce) { *{transition:none} }.
- tailwind.config.ts — theme.extend.colors.{background,foreground,card,cardForeground,popover,muted,mutedForeground,primary,primaryForeground,secondary,secondaryForeground,accent,accentForeground,border,input,ring,destructive,success,warning,neutralStatus} = "var(--token)". borderRadius→var(--radius*). boxShadow→var(--shadow*). fontFamily.sans→["var(--font-sans)"]. fontSize→escala. content: ["./src/**/*.{ts,tsx}"].
  NOTA: los hex están en tokens.css SIN hsl() wrapper; en tailwind.config referenciá `var(--token)` directo (no `hsl(var(...))`) porque los valores son hex, no canales HSL.
- src/lib/fonts.ts — localFont({ src:[...pesos...], variable:"--font-sans", display:"swap" }). Colocá los .woff2 de Space Grotesk en public/fonts/ (descargá el paquete OFL; si no hay red, registrá PENDIENTE CRÍTICO y usá un fallback local temporal documentado).
- src/lib/theme-script.ts — string del script anti-FOUC (ver código de referencia).
- src/components/ui/ThemeProvider.tsx — NO necesario como context pesado; el theme se aplica por data-theme en <html>. Un helper mínimo basta (el toggle real llega en prompt 08). En este paso, dejá el script inyectado en layout.

CÓDIGO DE REFERENCIA — script anti-FOUC (inyectar en <head> del layout raíz, dangerouslySetInnerHTML con string estático — permitido por ser constante sin input de usuario):
  export const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

INSTRUCCIONES
1. Creá tokens.css con los dos bloques [data-theme] EXACTOS + :root (radios/sombras/z/motion).
2. globals.css: tailwind directives + import tokens + body base + transición de color con guard de reduced-motion.
3. tailwind.config.ts con el mapeo completo. content path correcto.
4. fonts.ts con next/font/local y los woff2 en public/fonts.
5. Layout raíz (frontend)/layout.tsx: aplicá className de la fuente al <html>, inyectá themeScript en <head>, seteá suppressHydrationWarning en <html>. data-theme inicial lo pone el script (no lo hardcodees en SSR para evitar mismatch; usá suppressHydrationWarning).
6. Página de prueba temporal en / que muestre swatches de cada token semántico y textos en cada tamaño de la escala, con un botón que togglee data-theme (temporal, se reemplaza en 08).
7. Corré `npm run check:tokens` (si aún no existe el script, este paso lo crea el prompt 07 — por ahora hacé el grep manual: sin hex en className, sin valores arbitrarios con unidad `[NNpx]`, sin style inline con literales, font-family solo en fonts/tokens).
8. Verificá visualmente: dev en /, alterná el botón → colores cambian; recargá en dark → SIN flash claro (script bloqueante). Sacá screenshot mental/real a shots/ si el arnés ya corre.

QUÉ NO HACER
- Lista blanca: tokens.css, globals.css, tailwind.config.ts, src/lib/fonts.ts, src/lib/theme-script.ts, (frontend)/layout.tsx, public/fonts/*, design-system/MASTER.md, página de prueba temporal.
- PROHIBIDO: hex en className, valores arbitrarios con unidad, CSS custom con literales fuera de tokens.css, style inline con literales, Google Fonts CDN, más de un acento de fondo grande, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- `npm run dev` renderiza swatches; toggle cambia todos los colores; recarga en dark sin FOUC.
- `npm run typecheck` en cero. Grep de check:tokens limpio.
- CLAUDE.md §5 (decisión tokens+fuente), §3 (fundación visual lista), §8 bitácora. design-system/MASTER.md presente.
- Commit: `git commit -m "Step 002: tokens-tailwind-fuente-antifouc"`.

RUNBOOK
- Flash claro→oscuro al recargar → el script no está inline bloqueante en <head> o corre después de React; poné el <script dangerouslySetInnerHTML> como primer hijo de <head>.
- Colores no aplican en Tailwind → olvidaste que los valores son hex, no HSL: en tailwind.config usá `var(--token)` sin `hsl()`.
- Hydration mismatch warning por data-theme → agregá suppressHydrationWarning en <html>.
- Fuente no carga → verificá rutas de woff2 en public/fonts y que fonts.ts exporte variable; sin red, PENDIENTE CRÍTICO documentado.
- ANTI-THRASHING: máx 3 intentos; luego PENDIENTE CRÍTICO y stop.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual: swatches de los 22 tokens en dark y en light; los 8 tamaños tipográficos legibles; toggle instantáneo; recarga sin flash en ambos temas. typecheck 0, tokens grep limpio. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 03/21 — Contenido estático: globals y colecciones (CNT excepto vehículos)  [CAPACIDAD: BÁSICO]

CONTEXTO
- Existen tokens/fuente (02). No hay contenido tipado aún. Este paso COMPILA el LDD a src/content/*.ts (tipo + dato). Cero componentes.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: ninguna de UI (es data). Registrá SKILL FALTANTE si alguna declarada falta.

PRECONDICIÓN
- `npm run typecheck` en cero, dev levanta. Corregí regresiones primero.

OBJETIVO
- Crear src/content para CNT-01 site, CNT-02 nav, CNT-03 hero, CNT-05 marcas, CNT-06 stats, CNT-07 steps, CNT-08 features, CNT-09 testimonials, CNT-10 faq, CNT-11 announcement, CNT-13 legal. Cada archivo exporta `type` + `const`. Todos los TXT verbatim. (CNT-04 vehiculos y CNT-12 leads van en prompt 04/15.)

PAYLOAD (valores EXACTOS — copiá verbatim, cada string con su comentario // TXT-xxx)

CNT-01 site (src/content/site.ts) — export type Site, export const site:
  nombre:"Vértice Automotores"
  claim:"La agencia de autos usados en la que puedes confiar." // TXT-101
  whatsappNumero:"5215555555555"
  whatsappMensajeBase:"Hola, me interesa el {modelo} (ID {id}) que vi en su catálogo. ¿Sigue disponible?" // TXT-097
  email:"hola@verticeautomotores.com"
  telefono:"+52 55 5555 5555"
  direccion:"Av. Reforma 1234, Ciudad de México" // TXT-102
  horarios:"Lun a Vie 9–19 · Sáb 9–14" // TXT-103
  redes: [] (tipo {nombre:string;url:string}[])

CNT-02 nav (src/content/nav.ts):
  items: [
   {label:"Inicio",href:"/"} // TXT-130
   {label:"Catálogo",href:"/vehiculos"} // TXT-131
   {label:"Cómo funciona",href:"/#como-funciona"} // TXT-132
   {label:"Vende tu auto",href:"/#tasacion"} // TXT-133
   {label:"Contacto",href:"/#contacto"} // TXT-134
  ]
  legales: [
   {label:"Política de privacidad",href:"/privacidad"} // TXT-135
   {label:"Términos y condiciones",href:"/terminos"} // TXT-136
  ]
  ctaWhatsapp:"Consultar" // TXT-007

CNT-03 hero (src/content/hero.ts):
  badge:"Stock actualizado a diario" // TXT-001
  headline:"Encuentra tu próximo auto con total confianza" // TXT-002
  subheadline:"Autos usados seleccionados y verificados. Filtra, compara y consulta por WhatsApp en un toque." // TXT-003
  ctaPrimario:"Ver catálogo" // TXT-004
  ctaSecundario:"Cómo funciona" // TXT-005
  vehiculoDestacadoSlug:"toyota-corolla-2021"

CNT-05 marcas (src/content/marcas.ts) — type Marca {id,nombre,logoSeed}; const marcas: 8 items:
  {id:"toyota",nombre:"Toyota",logoSeed:"toyota"}
  {id:"volkswagen",nombre:"Volkswagen",logoSeed:"volkswagen"}
  {id:"chevrolet",nombre:"Chevrolet",logoSeed:"chevrolet"}
  {id:"ford",nombre:"Ford",logoSeed:"ford"}
  {id:"honda",nombre:"Honda",logoSeed:"honda"}
  {id:"nissan",nombre:"Nissan",logoSeed:"nissan"}
  {id:"renault",nombre:"Renault",logoSeed:"renault"}
  {id:"hyundai",nombre:"Hyundai",logoSeed:"hyundai"}

CNT-06 stats (src/content/stats.ts) — items {valor:number;sufijo:string;etiqueta:string}[]:
  {valor:300,sufijo:"+",etiqueta:"autos vendidos"}   // TXT-010
  {valor:12,sufijo:"",etiqueta:"años en el mercado"}  // TXT-011
  {valor:100,sufijo:"%",etiqueta:"unidades verificadas"} // TXT-012
  {valor:4.9,sufijo:"",etiqueta:"calificación de clientes"} // TXT-013

CNT-07 steps (src/content/steps.ts) — titulo + items {numero,icono,titulo,texto}[]:
  titulo:"Comprar tu auto es simple" // TXT-030
  1 {numero:1,icono:"Search",titulo:"Busca y filtra", // TXT-031
      texto:"Encuentra el auto ideal por marca, año, precio y kilometraje."} // TXT-032
  2 {numero:2,icono:"ClipboardCheck",titulo:"Revisa la ficha", // TXT-033
      texto:"Fotos grandes, datos completos y estado real de cada unidad."} // TXT-034
  3 {numero:3,icono:"MessageCircle",titulo:"Consulta por WhatsApp", // TXT-035
      texto:"Un toque y hablas con un asesor sobre ese auto exacto."} // TXT-036

CNT-08 features (src/content/features.ts) — type Feature {id,icono,titulo,texto}; 4 items:
  {id:"f-01",icono:"RefreshCw",titulo:"Stock siempre real", // TXT-041
    texto:"Cada auto muestra si está disponible, reservado o vendido. Sin pérdidas de tiempo."} // TXT-042
  {id:"f-02",icono:"Eye",titulo:"Datos transparentes", // TXT-043
    texto:"Kilometraje, año y transmisión reales en cada ficha. Lo que ves es lo que hay."} // TXT-044
  {id:"f-03",icono:"MessageCircle",titulo:"Atención directa", // TXT-045
    texto:"Hablas con un asesor por WhatsApp, no con un call center."} // TXT-046
  {id:"f-04",icono:"ShieldCheck",titulo:"Unidades verificadas", // TXT-047
    texto:"Revisamos mecánica y documentación antes de publicar cada auto."} // TXT-048
  (Título de sección SEC-05 "Por qué elegir Vértice" // TXT-040 va como const featuresTitulo o en el bloque; guardalo en features.ts export const featuresTitulo.)

CNT-09 testimonials (src/content/testimonials.ts) — {id,nombre,ubicacion,texto,avatarSeed,rating}; 3:
  {id:"t-01",nombre:"Diego M.",ubicacion:"CDMX",avatarSeed:"diego-m",rating:5, // TXT-050
    texto:"Consulté un Corolla por WhatsApp y en minutos ya tenía cita. Todo tal cual las fotos."} // TXT-051
  {id:"t-02",nombre:"Sofía R.",ubicacion:"Guadalajara",avatarSeed:"sofia-r",rating:5, // TXT-052
    texto:"Me encantó ver el estado real de cada auto. Fui al lote sabiendo exactamente qué ver."} // TXT-053
  {id:"t-03",nombre:"Carlos T.",ubicacion:"Monterrey",avatarSeed:"carlos-t",rating:5, // TXT-054
    texto:"Transparentes con el kilometraje y muy rápidos para responder. Compré con confianza."} // TXT-055

CNT-10 faq (src/content/faq.ts) — {id,pregunta,respuesta}; 5:
  q-01: "¿Los precios son negociables?" / "Sí, cada consulta se atiende de forma personal por WhatsApp. Escríbenos por el auto que te interesa." // TXT-060/061
  q-02: "¿Aceptan mi auto como parte de pago?" / "Sí, tomamos tu auto a cuenta. Usa \"Vende tu auto\" y te enviamos una estimación." // TXT-062/063
  q-03: "¿Ofrecen financiación?" / "Trabajamos con distintas opciones de financiación. Consúltanos por el vehículo y te asesoramos." // TXT-064/065
  q-04: "¿El kilometraje es real?" / "Sí. Verificamos cada unidad y publicamos el kilometraje real, sin excepciones." // TXT-066/067
  q-05: "¿Puedo ver el auto antes de comprar?" / "Claro. Agenda una visita por WhatsApp o el formulario y te esperamos en el lote." // TXT-068/069
  (Título de sección SEC-07: export const faqTitulo. El LDD no da TXT propio de título FAQ; usá "Preguntas frecuentes" como título estructural — REGISTRALO en CLAUDE.md §6 como texto de UI no proveniente del guion, para revisión humana.)

CNT-11 announcement (src/content/announcement.ts): {activo:true, texto:"Stock actualizado a diario"} // TXT-001

CNT-13 legal (src/content/legal.ts) — {privacidad:{titulo,actualizado,cuerpo:string[]}, terminos:{...}}:
  privacidad.titulo:"Política de Privacidad" // TXT-150
  privacidad.actualizado:"2026-06-01"
  privacidad.cuerpo:["<TXT-151 completo como un párrafo o dividido en oraciones>"]  // TXT-151 (pegá el texto verbatim del LDD §11)
  terminos.titulo:"Términos y Condiciones" // TXT-152
  terminos.actualizado:"2026-06-01"
  terminos.cuerpo:["<TXT-153 completo verbatim>"] // TXT-153

INSTRUCCIONES
1. Creá los 11 archivos con `export type X = {...}` y `export const x: X` (o `as const satisfies`). Tipos = contrato CMS-Ready: modelan la colección/global de Payload 1:1.
2. Pegá cada string EXACTO del payload (acentos, guiones largos "–", comillas). Comentario // TXT-xxx en cada valor.
3. Para TXT-151 y TXT-153, copiá el párrafo íntegro del LDD §11 (no lo resumas).
4. Creá src/content/index.ts que re-exporte todo (barrel) para imports limpios.
5. `npm run typecheck` en cero.

QUÉ NO HACER
- Lista blanca: src/content/{site,nav,hero,marcas,stats,steps,features,testimonials,faq,announcement,legal,index}.ts.
- PROHIBIDO: crear vehiculos.ts (prompt 04), inventar textos, cambiar copys, usar lorem, tocar (payload)/collections, hardcodear textos en componentes (todavía no hay componentes).

CRITERIO DE ACEPTACIÓN
- 11 archivos + index.ts creados; typecheck 0.
- Cada TXT del payload presente verbatim (grep de una frase clave por archivo).
- CLAUDE.md §3 (content globales listos), §6 (nota faqTitulo/textos de UI no-guion), §8. Commit: `git commit -m "Step 003: content-estatico"`.

RUNBOOK
- Error de tipo por enum → usá union de literales exacta ('manual'|'automatica' etc. aparecen en CNT-04, aquí solo aplica en su caso).
- Comillas dentro de strings (TXT-063 tiene comillas escapadas) → escapá con \" o usá comillas simples externas.
- ANTI-THRASHING: máx 3 intentos; luego PENDIENTE CRÍTICO y stop.

AUTOVALIDACIÓN Y CIERRE
- typecheck 0; grep de una frase por cada CNT presente. CLAUDE.md actualizado. Commit exacto. Reporte honesto (incluí la nota de faqTitulo para revisión humana).
```

---

```text
Prompt 04/21 — Contenido de vehículos + helpers de datos  [CAPACIDAD: BÁSICO]

CONTEXTO
- Existen los content estáticos (03). Falta el modelo clave CNT-04 vehiculos y los helpers de consulta que consumirán las páginas.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: ninguna de UI.

PRECONDICIÓN
- typecheck 0, dev levanta.

OBJETIVO
- Crear src/content/vehiculos.ts (type Vehiculo + 12 unidades) y src/lib/vehiculos.ts (helpers). Definir el shape de CNT-12 leads (tipo + zod) para reuso en prompt 15. Cubre CNT-04, shape CNT-12, TXT-094/096/097.

PAYLOAD — type Vehiculo (EXACTO):
  id:string; slug:string; marca:string (∈ marcas.id); modelo:string; anio:number(1990-2026);
  precio:number(>0); kilometraje:number(≥0); transmision:'manual'|'automatica';
  estado:'disponible'|'reservado'|'vendido'; combustible:'nafta'|'diesel'|'hibrido'|'electrico';
  descripcion:string; galeria:{seed:string;carroceria:string;color:string;alt:string}[] (≥1);
  destacado:boolean; fechaPublicado:string(ISO).
  carroceria ∈ {sedan,suv,hatchback,pickup,coupe}. color = hex de pintura (ej "#1F6FEB","#C0C5CC","#B02B2B","#0B0D10","#E8EAED","#2E7D32").
  descripcion patrón TXT-096: "{modelo} {año} en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día." (podés variar levemente por unidad manteniendo tono; registrá en CLAUDE.md que las descripciones siguen el patrón TXT-096).
  alt patrón TXT-094: "Foto de {modelo} {año}".

DATASET — 12 vehículos (mezcla de marcas/estados; 7 destacados). Slug kebab, id "v-0NN":
  v-001 toyota "Corolla XEI" 2021 automatica disponible nafta 289000 42000 destacado:true slug:"toyota-corolla-2021" carroceria:sedan
  v-002 volkswagen "Golf Highline" 2020 automatica disponible nafta 315000 55000 destacado:true slug:"volkswagen-golf-2020" carroceria:hatchback
  v-003 chevrolet "Onix Premier" 2022 manual disponible nafta 245000 28000 destacado:true slug:"chevrolet-onix-2022" carroceria:hatchback
  v-004 ford "Ranger XLT" 2019 automatica reservado diesel 520000 78000 destacado:true slug:"ford-ranger-2019" carroceria:pickup
  v-005 honda "Civic EXL" 2021 automatica disponible nafta 335000 39000 destacado:true slug:"honda-civic-2021" carroceria:sedan
  v-006 nissan "Kicks Advance" 2022 automatica disponible nafta 298000 31000 destacado:true slug:"nissan-kicks-2022" carroceria:suv
  v-007 renault "Duster Intens" 2020 manual disponible nafta 265000 61000 destacado:true slug:"renault-duster-2020" carroceria:suv
  v-008 hyundai "Tucson Limited" 2021 automatica vendido diesel 410000 47000 destacado:false slug:"hyundai-tucson-2021" carroceria:suv
  v-009 toyota "Hilux SRV" 2018 manual disponible diesel 545000 92000 destacado:false slug:"toyota-hilux-2018" carroceria:pickup
  v-010 volkswagen "Vento Comfortline" 2019 automatica vendido nafta 275000 68000 destacado:false slug:"volkswagen-vento-2019" carroceria:sedan
  v-011 ford "Focus SE" 2018 manual reservado nafta 230000 85000 destacado:false slug:"ford-focus-2018" carroceria:hatchback
  v-012 chevrolet "Cruze LT" 2020 automatica disponible nafta 295000 54000 destacado:false slug:"chevrolet-cruze-2020" carroceria:sedan
  Cada uno: galeria de 3 items con distinta `seed` (ej "{slug}-1/2/3") y `color` variado; alt="Foto de {modelo} {anio}"; fechaPublicado ISO entre "2026-04-01" y "2026-06-15".
  Verificá: al menos 6 estado "disponible", ≥1 "reservado", ≥1 "vendido". 7 con destacado:true (v-001..v-007).

PLAN DE ARCHIVOS
- src/content/vehiculos.ts — type Vehiculo, const vehiculos:Vehiculo[] (12).
- src/content/leads.ts — type Lead (CNT-12 shape: form_type:'contacto'|'tasacion'; nombre; telefono; email?; mensaje?; vehiculoInteres?; marcaAuto?; modeloAuto?; anioAuto?; kmAuto?; privacidad:boolean; createdAt:string; userAgent?). Export también los zod schemas leadContactoSchema y leadTasacionSchema (se usan en prompt 15). Importá zod.
- src/lib/vehiculos.ts — helpers:
    getAllVehiculos(): Vehiculo[]
    getVehiculoBySlug(slug:string): Vehiculo | undefined
    getDestacados(): Vehiculo[]  (destacado:true)
    getRelacionados(v:Vehiculo, n=3): Vehiculo[]  (misma marca o rango precio ±15%, excluye v, hasta n)
    filterVehiculos(params:{marca?:string[];estado?:string[];transmision?:string[];precioMin?:number;precioMax?:number;anioMin?:number;anioMax?:number;orden?:string}): Vehiculo[]
    getAllSlugs(): string[]  (para generateStaticParams/sitemap)
- src/lib/format.ts — formatPrecio(n):"$289,000" (Intl.NumberFormat es-MX sin decimales, símbolo $); formatKm(n):"42,000 km".

INSTRUCCIONES
1. Creá vehiculos.ts con las 12 unidades EXACTAS del payload.
2. Creá leads.ts con el tipo + los dos zod schemas (contacto: nombre 2-60, telefono 7-20 regex /^[\d\s+]+$/, email opcional email, mensaje 5-600, privacidad literal true, website honeypot vacío; tasacion: nombre, telefono, marcaAuto 2-40, modeloAuto 1-60, anioAuto 1990-2026, kmAuto 0-1000000, privacidad true, honeypot).
3. Creá lib/vehiculos.ts y lib/format.ts.
4. `npm run typecheck` 0. Escribí una prueba rápida temporal (o console en un route dev) para confirmar getVehiculoBySlug("toyota-corolla-2021") y getRelacionados devuelven lo esperado; removela luego.

QUÉ NO HACER
- Lista blanca: src/content/vehiculos.ts, src/content/leads.ts, src/lib/vehiculos.ts, src/lib/format.ts, (actualizar) src/content/index.ts.
- PROHIBIDO: crear componentes, tocar (payload)/collections, instalar Payload, inventar campos fuera del shape, imágenes reales (son renders procedurales en F1).

CRITERIO DE ACEPTACIÓN
- typecheck 0. 12 vehículos; filterVehiculos y getRelacionados devuelven resultados correctos (verificado).
- CLAUDE.md §3 (modelo vehiculos + helpers), §4 (nota patrón descripción TXT-096, alt TXT-094), §8. Commit: `git commit -m "Step 004: content-vehiculos-helpers"`.

RUNBOOK
- marca no coincide con marcas.id → validá que cada vehiculo.marca ∈ {toyota,volkswagen,chevrolet,ford,honda,nissan,renault,hyundai}.
- zod no instalado → estaba en prompt 01; si falta, PENDIENTE CRÍTICO.
- Intl formato con espacios raros → forzá locale "es-MX" y currency style o manual con separador de miles ",".
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- typecheck 0; helpers verificados; conteos (12 vehículos, 7 destacados, estados mezclados). CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 05/21 — Assets por código: logo, atmósfera, render de vehículo, avatar  [CAPACIDAD: ALTO]

CONTEXTO
- Existen tokens y content (02-04). No hay assets visuales. Todos los assets se generan por código (SVG/CSS): cero stock, cero CDN. Cubre AST-01,02,03,05,07,08 y mitiga R2 (renders creíbles).
- Leé CLAUDE.md + ARQUITECTURA.md. Skills:
  * arquitectura-headless (Tailwind, sin CSS custom con literales; los SVG usan currentColor / var(--token) donde aplique).
  * guardian-espacial-tipografico (color por tokens semánticos, no hex en className).
  * ui-ux-pro-max: consultá `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "automotriz render vehículo ilustración svg premium" --domain style --stack react`.

PRECONDICIÓN
- typecheck 0, dev levanta, check:tokens (grep manual) limpio.

OBJETIVO
- Componentes generadores deterministas en src/lib/assets/ + una página dev temporal para verlos. Fase 2 reemplaza AST-05/07/08 por uploads reales sin cambiar el shape {alt}.

PLAN DE ARCHIVOS (todos RSC salvo indicación)
- src/lib/assets/Logo.tsx — AST-01. Wordmark "Vértice" + isotipo chevron "V". SVG con currentColor (heredá text color). Props: {className?, showWordmark?}.
- src/lib/assets/HeroAtmosphere.tsx — AST-02. Fondo: gradiente radial grafito + grid en perspectiva (líneas con var(--border) opacidad decreciente) + viñeta. 100% CSS/SVG. aria-hidden. Se posiciona absoluto detrás del hero.
- src/lib/assets/VehicleRender.tsx — AST-05 (CLAVE, R2). Render SVG de auto por {carroceria, color, seed}. carroceria ∈ sedan|suv|hatchback|pickup|coupe → silueta lateral distinta y reconocible; color pinta la carrocería (acepta hex de la galería vía prop, permitido por ser DATO no className literal — pásalo por atributo `fill`); agregá sombra bajo el auto, reflejo metálico sutil (gradiente lineal AST-06) y piso de estudio. seed varía detalles menores (llantas/tono). Props: {carroceria, color, seed, alt, className?, priority?}. DEBE tener aspect-ratio fijo (4/3) para CLS 0. Incluí role="img" y aria-label={alt}.
- src/lib/assets/BrandLogo.tsx — AST-07. Wordmark simple por logoSeed (texto estilizado de la marca; no reproduzcas logos reales con precisión de marca registrada — usá wordmark tipográfico neutro con la inicial destacada). Props {seed, nombre}.
- src/lib/assets/Avatar.tsx — AST-08 (=CMP-10 base). Círculo con iniciales derivadas del nombre + color de fondo determinístico por seed (hashea seed → índice de una paleta de tokens/accent). Props {seed, nombre, size?}. rounded-full, aria-label={nombre}.
- src/lib/assets/Favicon: generá app/icon.svg (AST-03) con el isotipo; Next lo toma como favicon. (theme-color se define en metadata en prompt 18.)
- src/app/(frontend)/_dev/assets/page.tsx — página temporal que renderiza: logo, atmósfera, los 5 tipos de carrocería en varios colores, 8 brand logos, varios avatares. (Marcada para borrar en QA final o dejá bajo _dev.)

CÓDIGO DE REFERENCIA — hash determinístico para color de avatar:
  function hashSeed(seed:string){let h=0;for(let i=0;i<seed.length;i++){h=(h*31+seed.charCodeAt(i))>>>0;}return h;}
  const palette = ["bg-primary","bg-accent","bg-success","bg-warning","bg-secondary"]; // clases fijas, NO literales
  const cls = palette[hashSeed(seed)%palette.length];
  const iniciales = nombre.split(/\s+/).map(p=>p[0]).slice(0,2).join("").toUpperCase();

INSTRUCCIONES
1. Implementá cada generador. VehicleRender es el crítico: dedicá esfuerzo a que cada carrocería se distinga (sedan bajo con baúl, suv alto, hatchback trasera corta, pickup con caja, coupe techo inclinado). Ruedas, ventanas, línea de cintura, sombra y reflejo.
2. El color del auto viene del dato galeria[i].color (hex) — pásalo como atributo SVG `fill`/`stop-color` (DATO, permitido), nunca como className con hex.
3. Avatar y BrandLogo deterministas: mismo seed → mismo resultado siempre.
4. Creá la página _dev/assets y verificala en dev en los 3 breakpoints y ambos temas: los autos se leen como autos, la atmósfera no compite, el logo es nítido.
5. `npm run typecheck` 0; grep tokens limpio (sin hex en className; hex solo en atributos SVG de dato o en tokens.css).

QUÉ NO HACER
- Lista blanca: src/lib/assets/*, src/app/(frontend)/_dev/assets/page.tsx, src/app/(frontend)/icon.svg.
- PROHIBIDO: imágenes raster/stock, CDNs, reproducir logotipos de marca con fidelidad legalmente riesgosa, hex en className (usá currentColor/var/atributo SVG), tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- _dev/assets muestra logo, atmósfera, 5 carrocerías × varios colores, 8 brand logos, avatares. typecheck 0, tokens limpio.
- Los renders son reconocibles como autos (checklist visual). CLAUDE.md §3 (assets listos, nota R2 mitigado), §8. Commit: `git commit -m "Step 005: assets-por-codigo"`.

RUNBOOK
- Render se ve como una caja → agregá ruedas circulares, ventanas trapezoidales y línea de techo curva; diferenciá altura por carrocería.
- Hex marcado por check:tokens → asegurate que el hex está en atributo SVG (fill=) o en tokens.css, nunca en className.
- CLS en el render → fijá viewBox + width/height o aspect-ratio en el wrapper.
- ANTI-THRASHING: máx 3 intentos; si un render no convence tras 3, dejalo funcional y registrá "mejora visual pendiente AST-05" en CLAUDE.md §6.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual en 2 temas: autos legibles, atmósfera sutil, avatares con iniciales correctas, logo nítido. typecheck 0, tokens limpio. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 06/21 — Librería UI base (canónicos + PriceTag)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
- Existen tokens, content, assets (02-05). Ahora la librería UI canónica sobre shadcn/Radix. Cubre CMP-01 Button, CMP-02 Badge, CMP-03 Field, CMP-06 Skeleton, CMP-10 Avatar (envuelve AST-08), CMP-12 Card, CMP-19 PriceTag. (Modal/Accordion/Nav/Menu/Toggle en prompts posteriores.)
- Leé CLAUDE.md + ARQUITECTURA.md. Consultá graphify por dependencias existentes. Skills:
  * arquitectura-headless (shadcn/Radix, Tailwind, a11y nativa, target ≥44px).
  * design-engineer-motion (4 estados en todo clicable: default/hover/focus-visible/active + disabled/loading donde aplique).
  * guardian-espacial-tipografico (escala 4/8, variables semánticas, jerarquía).
  * ui-ux-pro-max: `... search.py "botones badges cards inputs design system oscuro" --domain style --stack react`; validación UX antes de cerrar: `... search.py "componentes accesibles estados foco" --domain ux --stack react`.

PRECONDICIÓN
- `npm run test:e2e:smoke` (si el arnés existe) + lint + typecheck. En este punto el arnés llega en 07; corré lint+typecheck y grep tokens. Corregí regresiones primero.

OBJETIVO
- 7 componentes en src/components/ui/ con contrato estándar (props variant/size, 4 estados, a11y), consumiendo solo tokens semánticos, funcionando en ambos temas.

PAYLOAD — contratos EXACTOS
CMP-01 Button (Button.tsx): props {variant?:'primary'|'secondary'|'ghost'; size?:'sm'|'base'|'lg'; loading?:boolean; asChild?:boolean} extends button attrs.
  primary: bg-primary text-primary-foreground; secondary: bg-secondary text-secondary-foreground; ghost: hover:bg-muted text-foreground.
  focus-visible: ring-2 ring-ring ring-offset-2 ring-offset-background. active: scale-[0.98]. disabled: opacity-50 pointer-events-none. loading: spinner (lucide Loader2 anim-spin) + label, aria-busy, disabled.
  size lg ≥48px alto (h-12), base h-11 (44px), sm h-9. <button> real. asChild vía Radix Slot para usarlo como <a>.
CMP-02 Badge (Badge.tsx): props {variant:'disponible'|'reservado'|'vendido'|'anuncio'|'neutro'}.
  disponible: bg-success/15 text-success; reservado: bg-warning/15 text-warning; vendido: bg-muted text-neutralStatus; anuncio: bg-primary/15 text-primary; neutro: bg-muted text-muted-foreground.
  Anatomía: <span> punto (•, span rounded-full de color) + texto. text-xs uppercase tracking-wide rounded-full px-2 py-0.5. El estado SIEMPRE por texto, no solo color.
CMP-03 Field (Field.tsx): props {label; name; type?:'text'|'tel'|'email'|'textarea'|'checkbox'; error?; hint?; required?} + input attrs.
  Estructura: <label htmlFor> → control → hint/error. error: border-destructive, mensaje text-destructive con role="alert", aria-invalid, aria-describedby. checkbox: label a la derecha. textarea variante. required real.
CMP-06 Skeleton (Skeleton.tsx): props {variant?:'card'|'text'|'image'; className?}. bg-muted rounded, shimmer por ANM-11 (se conecta luego; por ahora clase animate-pulse o placeholder de shimmer). aria-hidden.
CMP-10 Avatar (Avatar.tsx): envuelve src/lib/assets/Avatar (AST-08). props {seed,nombre,size?}. rounded-full, aria-label.
CMP-12 Card (Card.tsx): bg-card border border-border rounded-lg shadow-sm, padding escala (p-4/p-6). Subcomponentes CardHeader/CardBody/CardFooter opcionales. Hover (cuando prop interactive): shadow-md.
CMP-19 PriceTag (PriceTag.tsx): props {precio:number; size?:'lg'|'h3'}. Usa formatPrecio; font-variant-numeric tabular-nums (clase tabular-nums o util). aria-label={`Precio: ${formatted}`}. Sin decimales, símbolo $.

INSTRUCCIONES
1. Si shadcn no está inicializado, generá los primitivos manualmente sobre Radix (no dependas del CLI si complica). Instalá @radix-ui/react-slot si hace falta (fijá versión). Registrá cualquier dependencia nueva en CLAUDE.md §5.
2. Implementá los 7 con cva o helper propio para variantes (si usás class-variance-authority, fijá versión). cn() de utils.
3. 4 estados en Button y Field; target ≥44px en clicables.
4. Ampliá _dev/assets (o creá _dev/ui) como kitchen-sink: cada componente en todas sus variantes/estados, en ambos temas.
5. lint + typecheck 0; grep tokens limpio (sin hex, sin arbitrarios con unidad — usá h-11/h-12 no h-[44px]).

QUÉ NO HACER
- Lista blanca: src/components/ui/{Button,Badge,Field,Skeleton,Avatar,Card,PriceTag}.tsx, src/app/(frontend)/_dev/ui/page.tsx.
- PROHIBIDO: valores arbitrarios con unidad (usá la escala; excepción documentada solo si imprescindible), hex en className, style inline con literales, agregar deps fuera de radix-slot/cva, 'use client' salvo que un componente lo necesite (estos son RSC-safe salvo interacción; Button/Field pueden ser server salvo que manejen estado — mantené client solo si imprescindible), tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Kitchen-sink muestra los 7 con todas las variantes en dark y light. lint+typecheck 0, tokens limpio.
- Button: hover/focus-visible/active/disabled/loading visibles. Badge por texto+punto. Field con error accesible.
- CLAUDE.md §3 (librería base), §5 (deps nuevas), §8. Commit: `git commit -m "Step 006: ui-base"`.

RUNBOOK
- focus-visible no se ve → asegurá ring-offset-background y que no haya outline-none sin reemplazo.
- Radix Slot type error con asChild → tipá props con ComponentPropsWithoutRef y usá Slot condicional.
- h-[44px] marcado → cambiá a h-11 (44px) de la escala.
- Badge solo color (falla regla) → agregá el punto + texto.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual: 7 componentes, todas las variantes/estados, 2 temas; foco visible; targets ≥44px. lint+typecheck 0, tokens limpio. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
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
```

---

```text
Prompt 08/21 — Shell: NavShell, MobileMenu, FooterShell, ThemeToggle, layout  [CAPACIDAD: ALTO]

CONTEXTO
- Existe arnés smoke (07). Falta el chrome del sitio. Cubre CMP-07 NavShell, CMP-08 MobileMenu, CMP-09 FooterShell, CMP-11 ThemeToggle, SEC-13 Footer, TXT-007/130-140/101-104.
- Leé CLAUDE.md + ARQUITECTURA.md. graphify para ver content/nav, content/site. Skills:
  * arquitectura-headless (sticky+blur, landmarks, skip-link, a11y).
  * design-engineer-motion (MobileMenu spring ANM-04, focus trap; toggle con 4 estados).
  * guardian-espacial-tipografico (jerarquía footer, dual-theme).
  * ui-ux-pro-max: `... search.py "navbar sticky footer menú mobile drawer" --domain ux --stack react`.

PRECONDICIÓN
- `npm run test:e2e:smoke` + lint + typecheck verdes. Corregí regresiones primero.

OBJETIVO
- Navbar sticky con blur al scroll, menú mobile drawer accesible, footer completo, toggle de tema persistente, montados en layout raíz con skip-link y landmarks. Sin FOUC (script del prompt 02).

PAYLOAD
- Nav items (CNT-02): Inicio /, Catálogo /vehiculos, Cómo funciona /#como-funciona, Vende tu auto /#tasacion, Contacto /#contacto. Legales: Privacidad /privacidad, Términos /terminos. CTA WhatsApp "Consultar" (TXT-007) → wa.me con site.whatsappNumero + mensaje genérico.
- Footer (SEC-13): 4 columnas desktop / apiladas mobile:
    col1: Logo (AST-01) + claim TXT-101 "La agencia de autos usados en la que puedes confiar."
    col2: Navegación (items de nav)
    col3: Legal (legales)
    col4: Contacto: direccion TXT-102, horarios TXT-103, email, telefono, botón WhatsApp.
  Barra inferior: copyright TXT-104 "© {año} Vértice Automotores. Todos los derechos reservados." (año dinámico server-render, sin mismatch) + links legales.
- aria-labels: nav "Navegación" (TXT-140), toggle "Cambiar tema" (TXT-137), abrir menú "Abrir menú" (TXT-138), cerrar "Cerrar menú" (TXT-139).

PLAN DE ARCHIVOS
- src/components/ui/ThemeToggle.tsx (CMP-11, 'use client') — botón icono sol/luna (lucide Sun/Moon). Lee data-theme actual, togglea, persiste localStorage('theme'), aplica setAttribute en <html>. aria-pressed/aria-label TXT-137, target ≥44px. Dispara trackEvent('theme_toggle',{tema}).
- src/components/ui/NavShell.tsx (CMP-07) — RSC contenedor + hoja client para el listener de scroll (NavScroll.tsx client que aplica bg-background/80 backdrop-blur border-b border-border al hacer scroll >8px). sticky top-0 z-sticky. Logo, links (aria-current en activo vía usePathname en un client wrapper o Link con comparación), ThemeToggle, WhatsApp Button, hamburguesa <md. <nav aria-label="Navegación">.
- src/components/ui/MobileMenu.tsx (CMP-08, 'use client') — Radix Dialog como drawer desde la derecha, overlay bg-background/70 backdrop-blur, panel con links en columna, WhatsApp + ThemeToggle al pie. Entrada spring ANM-04 (Framer: translateX 100%→0). focus trap (Radix lo da), Esc cierra, aria-expanded en trigger. Cierre por botón/overlay/Esc.
- src/components/ui/FooterShell.tsx (CMP-09) — <footer> RSC, 4 columnas responsivas, año con new Date().getFullYear() en server.
- src/lib/analytics.ts — trackEvent(name,payload): si !process.env.ANALYTICS_ID → no-op; si hay ID, push a dataLayer/console. (Wrapper, sin script externo si vacío.)
- src/lib/whatsapp.ts — buildWhatsappUrl({numero, modelo?, id?, mensajeBase}): reemplaza {modelo}/{id}; encodeURIComponent; retorna https://wa.me/{numero}?text=...
- src/app/(frontend)/layout.tsx (actualizar) — <html suppressHydrationWarning> con themeScript en <head>, fuente, skip-link "Saltar al contenido" → #main, <NavShell/>, <main id="main">{children}</main>, <FooterShell/>.

CÓDIGO DE REFERENCIA — NavScroll (client leaf):
  'use client';
  export function useScrolled(threshold=8){const [s,setS]=useState(false);useEffect(()=>{const on=()=>setS(window.scrollY>threshold);on();window.addEventListener('scroll',on,{passive:true});return()=>window.removeEventListener('scroll',on);},[threshold]);return s;}

INSTRUCCIONES
1. ThemeToggle primero; verificá persistencia (recargar mantiene tema) y sin FOUC.
2. NavShell + NavScroll: sticky, transparente arriba, blur+borde al scrollear. aria-current en link activo.
3. MobileMenu con Radix Dialog + Framer spring; focus trap y Esc.
4. FooterShell con año dinámico server.
5. analytics.ts + whatsapp.ts.
6. Montá todo en layout con skip-link y landmarks (header/nav/main/footer).
7. Ampliá e2e: smoke assert navbar visible, footer con copyright del año, toggle cambia data-theme y persiste tras reload, menú mobile abre/cierra por Esc y overlay, screenshots navbar/footer en 3 bp × 2 temas.
8. test:e2e:smoke + test:a11y + check:tokens + lint + typecheck verdes.

QUÉ NO HACER
- Lista blanca: ThemeToggle, NavShell, NavScroll, MobileMenu, FooterShell, layout.tsx, lib/analytics.ts, lib/whatsapp.ts, e2e updates.
- PROHIBIDO: 'use client' en NavShell/FooterShell salvo el leaf de scroll y el menú; hex en className; script externo de analítica si ANALYTICS_ID vacío; fetch interno; tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Navbar sticky con blur al scroll; menú mobile accesible (Esc/overlay/focus trap); footer con 4 columnas y copyright del año; toggle persistente sin FOUC.
- test:e2e:smoke + test:a11y (0 serias) + check:tokens + lint + typecheck verdes. Screenshots en shots/.
- CLAUDE.md §3 (shell), §8. Commit: `git commit -m "Step 008: shell-nav-footer-toggle"`.

RUNBOOK
- FOUC al recargar → script del prompt 02 debe estar; ThemeToggle no debe re-aplicar en un useEffect tardío que pise el valor.
- Hydration mismatch en copyright año → renderizá el año en server (Footer es RSC); no uses Date en client.
- Focus trap no funciona → usá Radix Dialog (lo provee); no reinventes.
- aria-current no marca → compará pathname normalizado.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual 3 bp × 2 temas: navbar (transparente→blur), menú mobile abre/cierra, footer completo, toggle. Forms N/A aquí. test:e2e:smoke/a11y/tokens/content verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 09/21 — Todas las secciones de home (versión estructural)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
- Existe el shell (08). Ahora TODAS las secciones de home en versión ESTRUCTURAL: layout correcto, contenido real desde src/content, tokens base, navegable en 3 breakpoints. Skin final y animaciones llegan en prompts 12-15. Cubre SEC-01..08 (estructural).
- Leé CLAUDE.md + ARQUITECTURA.md. graphify para content y ui. Skills:
  * arquitectura-headless, guardian-espacial-tipografico (mobile-first, jerarquía, tokens).
  * ui-ux-pro-max: `... search.py "landing automotriz secciones layout catálogo" --domain ux --stack react`.

PRECONDICIÓN
- test:e2e:smoke + a11y + tokens + lint + typecheck verdes. Corregí regresiones primero.

OBJETIVO
- Un bloque por sección en src/components/blocks/, importando SOLO de src/content, montados en (frontend)/page.tsx en orden. Anclas #como-funciona, #tasacion (placeholder), #contacto. Cero strings hardcodeados.

PLAN DE ARCHIVOS (RSC salvo hojas)
- blocks/Hero.tsx (SEC-01) — badge (CNT-11/03), H1 headline, subheadline, CTA primario (→/vehiculos) + secundario (→#como-funciona), placeholder de QuickSearch (3 campos estáticos por ahora) y VehicleRender del destacado (getVehiculoBySlug(hero.vehiculoDestacadoSlug)). Layout: mobile apilado, desktop 55/45. HeroAtmosphere de fondo.
- blocks/TrustBar.tsx (SEC-02) — stats (CNT-06): grid 2×2 mobile / fila 4 desktop con separadores border-border. Valores estáticos (contador anima en 13).
- blocks/FeaturedCatalog.tsx (SEC-03) — título TXT-020, link "Ver todo el catálogo" TXT-021→/vehiculos; chips de filtro rápido (estáticos por ahora); grid de getDestacados() usando una VehicleCard estructural mínima (media VehicleRender + modelo/año + PriceTag + km/transmisión + badge estado). grid 1/2/3 col. (VehicleCard final CMP-13 en prompt 13; acá una versión mínima inline o un primer VehicleCard.tsx simple.)
- blocks/HowItWorks.tsx (SEC-04) — id="como-funciona". steps (CNT-07): título + 3 tarjetas (número, icono lucide dinámico por nombre, título, texto). 3 col desktop.
- blocks/Differentiators.tsx (SEC-05) — featuresTitulo TXT-040 + 4 features (CNT-08): icono en contenedor bg-muted redondeado, título, texto. 2×2 / 4 col.
- blocks/Testimonials.tsx (SEC-06) — 3 testimonials (CNT-09): Avatar (CMP-10) por avatarSeed, nombre, ubicación, estrellas (rating), cita. 3 col.
- blocks/Faq.tsx (SEC-07) — faqTitulo + 5 items (CNT-10) en lista simple (Accordion real CMP-05 en prompt 14; acá <details> o lista expandida estructural). max-w-3xl centrado.
- blocks/ContactCta.tsx (SEC-08) — id="contacto". título TXT-070, subtítulo TXT-071, placeholder de formulario (campos estáticos) + alternativa WhatsApp TXT-072. (Form real FRM-01 en prompt 15.)
- src/components/ui/Icon.tsx — helper que mapea nombre string (CNT-07/08) a componente lucide dinámico de forma segura (whitelist).
- (frontend)/page.tsx — importa y ordena: Hero, TrustBar, FeaturedCatalog, HowItWorks, Differentiators, Testimonials, Faq, ContactCta. (Footer ya en layout.)

INSTRUCCIONES
1. Icon.tsx con whitelist de iconos usados (Search, ClipboardCheck, MessageCircle, RefreshCw, Eye, ShieldCheck, Car, Star, Sun, Moon, Menu, X, ChevronRight, Filter, etc.).
2. Cada bloque importa de src/content; CERO strings hardcodeados (los textos de UI no-guion como faqTitulo salen de content o de una const documentada).
3. Montá en page.tsx en orden del LDD §2.
4. Verificá en dev los 3 breakpoints: sin scroll horizontal, contenido crítico presente, jerarquía correcta.
5. Ampliá e2e: smoke assert cada sección renderiza (por un TXT clave: TXT-002 hero, TXT-020 catálogo, TXT-030 pasos, TXT-040 diferenciales, TXT-070 contacto); screenshots por sección en 3 bp (dark). Desmarcá skips de / si los había.
6. test:e2e:smoke + a11y + tokens + content + lint + typecheck verdes.

QUÉ NO HACER
- Lista blanca: blocks/{Hero,TrustBar,FeaturedCatalog,HowItWorks,Differentiators,Testimonials,Faq,ContactCta}.tsx, ui/Icon.tsx, ui/VehicleCard.tsx (mínimo), page.tsx.
- PROHIBIDO: hardcodear textos, animaciones complejas (van en skin), formularios funcionales aún, filtros funcionales aún, hex en className, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Home muestra las 8 secciones en orden con contenido real, navegable en 390/768/1440 sin scroll horizontal.
- e2e asserts por TXT clave verdes; screenshots por sección en shots/. a11y 0 serias. tokens/content/lint/typecheck 0.
- CLAUDE.md §3 (secciones estructurales), §6 (skin/anim/forms pendientes), §8. Commit: `git commit -m "Step 009: home-estructural"`.

RUNBOOK
- Icono dinámico rompe build → usá whitelist con import estático, no import() dinámico por string arbitrario.
- Scroll horizontal en mobile → revisá anchos fijos; usá w-full/max-w y grid responsive.
- check:content falla → algún texto no está en content; agregalo al CNT, no al componente.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual 3 bp: 8 secciones, contenido real, jerarquía, sin overflow. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto (lista de skin/anim/forms pendientes).
```

---

```text
Prompt 10/21 — Rutas de catálogo y detalle (versión estructural)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
- Home estructural lista (09). Faltan /vehiculos y /vehiculos/[slug] en versión estructural, más las páginas /gracias, /privacidad, /terminos, 404, error boundary. Cubre SEC-09,10,11,12 (estructural) y rutas.
- Leé CLAUDE.md + ARQUITECTURA.md. graphify para lib/vehiculos, content/legal. Skills: arquitectura-headless, guardian-espacial-tipografico.

PRECONDICIÓN
- test:e2e:smoke + a11y + tokens + content + lint + typecheck verdes.

OBJETIVO
- Rutas navegables server-render, con filtros por searchParams leídos en el server (versión estructural de UI de filtros), detalle con galería/ficha/relacionados estructurales, y páginas auxiliares completas.

PLAN DE ARCHIVOS
- (frontend)/vehiculos/page.tsx (SEC-09) — RSC. Lee searchParams (marca, estado, transmision, precioMin/Max, anioMin/Max, orden). Llama filterVehiculos. Encabezado TXT-090 "Catálogo de vehículos" + contador TXT-091 "{n} vehículos disponibles" (patrón). Layout: sidebar de filtros (estructural, links que setean searchParams por ahora; FilterSidebar client real en prompt 16) + grid de VehicleCard. Vacío → TXT-093 + botón limpiar. Orden TXT-092.
- (frontend)/vehiculos/[slug]/page.tsx (SEC-10/11/12) — RSC. generateStaticParams desde getAllSlugs. getVehiculoBySlug; si no existe → notFound(). Estructura: galería estructural (imagen principal VehicleRender + thumbs estáticos, SEC-10), ficha (H1 modelo+año, PriceTag, badge estado, specs km/transmisión/marca/año en grid, descripción, botón WhatsApp inline con buildWhatsappUrl, SEC-11), relacionados getRelacionados (3 VehicleCard, TXT-099b, SEC-12). El WhatsApp flotante y la Gallery interactiva llegan en 17.
- (frontend)/gracias/page.tsx — TXT-107 título, TXT-108 texto, TXT-109 CTA "Seguir viendo autos"→/vehiculos. Lee ?tipo para mensaje. noindex.
- (frontend)/privacidad/page.tsx — legal.privacidad (título, actualizado, cuerpo[]). 
- (frontend)/terminos/page.tsx — legal.terminos.
- (frontend)/not-found.tsx — 404: TXT-105 título, TXT-106 texto, TXT-100b "Volver al inicio"→/.
- (frontend)/error.tsx ('use client') — TXT-100 + TXT-100b.

INSTRUCCIONES
1. Implementá vehiculos/page.tsx leyendo searchParams en server y filtrando. Contador coincide con cards.
2. Implementá [slug]/page.tsx con generateStaticParams + notFound para slug inexistente.
3. Páginas auxiliares con content real.
4. not-found y error con estilo del sistema.
5. Ampliá e2e/smoke: desmarcá skips de /vehiculos, /vehiculos/toyota-corolla-2021, /gracias, /privacidad, /terminos; assert por TXT (TXT-090, modelo del vehículo, TXT-107, TXT-150, TXT-152); assert 404 en slug inexistente; screenshots desktop dark de cada ruta. Assert que /vehiculos?estado=disponible filtra (contador < total).
6. Suites verdes.

QUÉ NO HACER
- Lista blanca: vehiculos/page.tsx, vehiculos/[slug]/page.tsx, gracias/page.tsx, privacidad/page.tsx, terminos/page.tsx, not-found.tsx, error.tsx, e2e updates.
- PROHIBIDO: filtros como client-state (deben ser searchParams server), fetch a /api interno, hardcodear textos, Gallery interactiva o flotante (prompt 17), tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- /vehiculos server-render filtra por searchParams; contador coincide. /vehiculos/[slug] muestra galería/ficha/relacionados estructurales; slug inválido → 404. Auxiliares con content real.
- smoke cubre todas las rutas; filtro por URL verificado. a11y/tokens/content/lint/typecheck verdes.
- CLAUDE.md §3 (rutas), §6 (Gallery/flotante/FilterSidebar pendientes), §8. Commit: `git commit -m "Step 010: rutas-catalogo-detalle-estructural"`.

RUNBOOK
- searchParams tipos → en Next App Router page recibe {searchParams}; parseá arrays (marca puede repetirse) con normalización.
- generateStaticParams vs dynamic → si usás searchParams la page es dinámica; está bien para catálogo. Detalle puede ser estático por slug.
- notFound no dispara → importá de next/navigation y llamá cuando undefined.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual: /vehiculos con grid+contador, detalle completo estructural, gracias/privacidad/terminos/404. Filtro por URL. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 11/21 — QA GATE del esqueleto navegable  [CAPACIDAD: ALTO]

CONTEXTO
- El esqueleto completo existe: shell + home (8 secciones) + rutas catálogo/detalle/auxiliares, todo estructural (01-10). Este prompt NO agrega features: verifica que el esqueleto está sólido antes de empezar el skin.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: webapp-testing; ui-ux-pro-max validación UX `... search.py "auditoría accesibilidad responsive" --domain ux --stack react`.

PRECONDICIÓN
- Todas las suites deben poder correr. Si algo falla, este prompt lo corrige (es su trabajo).

OBJETIVO
- Regresión completa del esqueleto: smoke en 3 breakpoints × 2 temas, axe en ambos temas con menú abierto, check:content, check:tokens, paridad responsive (cero scroll horizontal), revisión visual de screenshots contra los wireframes del LDD. Corregir toda regresión.

INSTRUCCIONES
1. Ejecutá y dejá en verde: `npm run lint`, `npm run typecheck`, `npm run check:tokens`, `npm run check:content`, `npm run test:e2e:smoke`, `npm run test:a11y`.
2. Generá el set completo de screenshots por sección×breakpoint×tema (home 8 secciones + navbar + footer + /vehiculos + detalle) en shots/. ABRÍ y MIRÁ cada uno.
3. Checklist visual literal (marcá cada uno):
   [ ] Hero: H1, subheadline, buscador (placeholder) y CTA visibles sin scroll en 1440×900.
   [ ] TrustBar: 4 métricas con etiqueta, 2×2 mobile / fila desktop.
   [ ] FeaturedCatalog: ≥6 cards con estado/precio/año/km/transmisión; grid 1/2/3.
   [ ] HowItWorks: 3 pasos numerados con icono/título/texto.
   [ ] Differentiators: 4 features con icono/título/texto.
   [ ] Testimonials: 3 con avatar determinístico/nombre/ubicación/estrellas/cita.
   [ ] Faq: 5 preguntas visibles.
   [ ] ContactCta: título/subtítulo/placeholder form/alternativa WhatsApp.
   [ ] Footer: 4 columnas / apilado, copyright con año.
   [ ] /vehiculos: grid + contador coincide; filtro por URL funciona.
   [ ] Detalle: galería + ficha (precio/badge/specs/desc/WhatsApp) + relacionados.
   [ ] Ambos temas AA; sin scroll horizontal en 320/390/768/1440/1920.
4. Paridad responsive: assert e2e de scrollWidth<=clientWidth en cada breakpoint para /, /vehiculos, detalle.
5. Verificá contraste AA de textos clave en ambos temas (axe cubre; revisá manual los grises muted).
6. Corregí cada hallazgo. Reejecutá hasta verde total.

QUÉ NO HACER
- PROHIBIDO: agregar features nuevas (skin/anim/forms van después), tapar fallos con skips, tocar (payload)/collections. Solo correcciones de regresión del esqueleto.

CRITERIO DE ACEPTACIÓN
- lint/typecheck/tokens/content/smoke/a11y TODOS verdes. Set completo de screenshots revisado; checklist visual 100% ok. Cero scroll horizontal en los 5 anchos.
- CLAUDE.md §7 (estado del arnés), §3 (esqueleto verificado), §8. Commit: `git commit -m "Step 011: qa-gate-esqueleto"`.

RUNBOOK
- axe: contraste muted-foreground → verificá que uses el token correcto por tema; los del LDD son AA.
- Screenshot no coincide con wireframe → ajustá layout (orden, columnas) sin agregar skin.
- Scroll horizontal → localizá el elemento con overflow (DevTools) y acotá con max-w/overflow-hidden puntual.
- ANTI-THRASHING: máx 3 intentos por hallazgo; si uno resiste, PENDIENTE CRÍTICO en CLAUDE.md y seguí con los demás.

AUTOVALIDACIÓN Y CIERRE
- Todas las suites verdes; checklist visual completo; paridad responsive. CLAUDE.md §7 actualizado con el estado del gate. Commit exacto. Reporte honesto (cualquier PENDIENTE CRÍTICO explícito).
```

---

```text
Prompt 12/21 — Hero + QuickSearch (skin final, SEC-01)  [CAPACIDAD: ALTO]

CONTEXTO
- Esqueleto verificado (11). Empieza el skin. Este prompt lleva el Hero a versión final cinematográfica y hace funcional el QuickSearch. Cubre SEC-01, CMP-14 QuickSearch, ANM-01 (reveal), TXT-001-009b.
- Leé CLAUDE.md + design-system/MASTER.md + ARQUITECTURA.md. graphify para Hero/assets. Skills:
  * arquitectura-headless, guardian-espacial-tipografico (jerarquía display, tokens).
  * design-engineer-motion (ANM-01 reveal con spring reveal; QuickSearch 4 estados por campo/botón).
  * ui-ux-pro-max: `... search.py "hero automotriz premium oscuro buscador" --domain style --stack react`; validación `--domain ux`.
  * frontend-design si está (anti-genericidad).

PRECONDICIÓN
- Suites del gate verdes. Corregí regresiones primero.

OBJETIVO
- Hero final: badge, H1 display fluido, subheadline, QuickSearch horizontal (Marca|Año|Precio|botón) funcional que navega a /vehiculos?marca=&anio=&precio= y dispara search_submit; VehicleRender destacado grande sobre HeroAtmosphere; reveal ANM-01. Above-the-fold correcto en 1440×900.

PAYLOAD (TXT verbatim)
- badge: "Stock actualizado a diario" (TXT-001, de announcement si activo).
- H1: "Encuentra tu próximo auto con total confianza" (TXT-002).
- subheadline: "Autos usados seleccionados y verificados. Filtra, compara y consulta por WhatsApp en un toque." (TXT-003).
- CTA primario: "Ver catálogo" (TXT-004)→/vehiculos. secundario: "Cómo funciona" (TXT-005)→#como-funciona.
- QuickSearch: labels Marca (TXT-008), Año (TXT-009), Precio (TXT-009b); botón "Buscar" (TXT-006).
  Marca: select de marcas (CNT-05) + opción "Todas". Año: rangos (ej. 2022+, 2020-2021, 2018-2019, ≤2017) → mapear a anioMin/anioMax. Precio: rangos bajo (≤250000) / medio (250001-350000) / alto (>350000) → precioMin/Max. Permite enviar vacío ("ver todo").
- Wireframes: mobile apilado (Marca full, [Año|Precio], botón full, render recortado abajo); tablet 60/40; desktop 55/45 con QuickSearch horizontal de 3 campos + botón.
- Criterio: en 1440×900 H1+subheadline+3 campos+CTA visibles sin scroll; submit navega con params y dispara search_submit.

PLAN DE ARCHIVOS
- src/components/ui/QuickSearch.tsx (CMP-14, 'use client') — 3 selects + botón. onSubmit construye query (URLSearchParams), router.push('/vehiculos?...'), trackEvent('search_submit',{marca,anio,precio}). labels con htmlFor o aria-label; <form> submit por Enter. 4 estados por control.
- src/lib/motion.ts — presets spring: reveal {type:'spring',stiffness:120,damping:20}, cardHover {stiffness:300,damping:24}, modalMenu {stiffness:260,damping:30,mass:1}. Helper revealVariants con prefers-reduced-motion (usar useReducedMotion de Framer en los componentes client, o variantes que caen a sin-translate).
- src/components/blocks/Reveal.tsx ('use client') — wrapper Framer que aplica ANM-01 (opacity 0→1, y 16→0) al entrar en viewport (whileInView, once); respeta prefers-reduced-motion (sin translate). Reusable por todas las secciones.
- blocks/Hero.tsx (actualizar) — skin final: HeroAtmosphere de fondo, badge, H1 text-display fluido, subheadline text-lg, QuickSearch, CTAs, VehicleRender grande. Envolver con Reveal.

INSTRUCCIONES
1. motion.ts + Reveal.tsx (client leaf), respetando reduced-motion.
2. QuickSearch client funcional con navegación y evento.
3. Hero skin final con atmósfera y render grande; ajustá above-the-fold para 1440×900.
4. Verificá: submit del buscador con Marca=Toyota, Año=2020-2021, Precio=medio → URL /vehiculos?marca=toyota&anioMin=2020&anioMax=2021&precioMin=...&precioMax=... y catálogo filtra.
5. Ampliá e2e: assert Hero above-the-fold en 1440 (elementos visibles sin scroll), submit QuickSearch cambia URL con params, screenshots Hero en 3 bp × 2 temas; verificá reveal (con reduced-motion emulado el contenido aparece sin translate).
6. Suites verdes.

QUÉ NO HACER
- Lista blanca: QuickSearch.tsx, motion.ts, Reveal.tsx, Hero.tsx, e2e updates.
- PROHIBIDO: animar layout (solo transform/opacity), degradados saturados multicolor, más de un CTA primary compitiendo, hex en className, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Hero final en 3 bp × 2 temas; above-the-fold correcto en 1440×900; QuickSearch navega con params y dispara search_submit; reveal respeta reduced-motion.
- e2e/a11y/tokens/content/lint/typecheck verdes; screenshots actualizados.
- CLAUDE.md §3 (Hero/QuickSearch/motion base), §8. Commit: `git commit -m "Step 012: hero-quicksearch-skin"`.

RUNBOOK
- Above-the-fold cortado en 1440 → reducí tamaños/espaciados; el render puede recortarse pero H1/subhead/buscador/CTA no.
- router.push no navega → usePathname/useRouter de next/navigation (App Router) en client.
- Reveal no respeta reduced-motion → usá useReducedMotion() y saltá translate.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual 3 bp × 2 temas: Hero cinematográfico, buscador funcional, render legible, reveal suave. Buscador probado hasta filtrar catálogo. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 13/21 — Catálogo destacado + VehicleCard + barra de confianza (skin, SEC-02/03)  [CAPACIDAD: ALTO]

CONTEXTO
- Hero final (12). Ahora VehicleCard final (CMP-13) con lift, el grid destacado con stagger, y el contador de métricas. Cubre SEC-02, SEC-03, CMP-13, ANM-02 (stagger), ANM-03 (hover lift), ANM-10 (contador), TXT-010-022.
- Leé CLAUDE.md + design-system/MASTER.md + ARQUITECTURA.md. graphify para VehicleCard/blocks. Skills:
  * arquitectura-headless, guardian-espacial-tipografico.
  * design-engineer-motion (ANM-02/03/10; card 4 estados; skeleton en carga).
  * ui-ux-pro-max: `... search.py "card producto e-commerce grid catálogo oscuro" --domain style --stack react`.

PRECONDICIÓN
- Suites verdes.

OBJETIVO
- VehicleCard final; FeaturedCatalog con stagger y chips (visualmente finales, filtro rápido opcional client); TrustBar con contador animado 0→valor una vez en viewport (o directo si reduced-motion).

PAYLOAD (TXT verbatim)
- SEC-03: título "Autos destacados" (TXT-020), link "Ver todo el catálogo" (TXT-021)→/vehiculos, vacío "Pronto sumaremos más unidades. Escríbenos y te avisamos." (TXT-022).
- SEC-02 stats (CNT-06): 300+ autos vendidos (TXT-010), 12 años en el mercado (TXT-011), 100% unidades verificadas (TXT-012), 4.9 calificación de clientes (TXT-013). El contador anima el número; sufijo y etiqueta acompañan. 4.9 con un decimal.
- Badges estado: Disponible (TXT-099c), Reservado (TXT-099d), Vendido (TXT-099e).
- VehicleCard: media (VehicleRender aspect 4/3, badge estado superpuesto arriba-izq) → cuerpo (modelo+año text-h3, specs km·transmisión text-sm muted) → footer (PriceTag + chevron). Toda la card es <a> al detalle con aria-label "Ver {modelo} {año}". Hover: lift -4px + shadow-md (ANM-03). focus-visible ring en toda la card. Vendido: overlay sutil + badge "Vendido". Dispara vehiculo_view al navegar (o el evento se dispara en la page de detalle; mantené consistencia con prompt 17/18).

PLAN DE ARCHIVOS
- src/components/ui/VehicleCard.tsx (CMP-13) — RSC para el markup; el lift hover puede ser CSS (transition transform/shadow) para mantenerlo server, o un client leaf mínimo con Framer. Preferí CSS hover + focus-within para no clientizar. transmisión mostrada como "Automática"/"Manual" (TXT-099g/h). km con formatKm.
- src/components/ui/Stagger.tsx ('use client') — wrapper Framer que aplica ANM-02 (stagger 60ms/item, opacity+translateY) a hijos al entrar en viewport; reduced-motion → todos visibles sin delay.
- src/components/ui/Counter.tsx ('use client', CMP para ANM-10) — anima number 0→valor con rAF al entrar en viewport (una vez); reduced-motion → valor final directo. Soporta decimales (4.9) y sufijo.
- blocks/FeaturedCatalog.tsx (actualizar) — grid de getDestacados() con VehicleCard, envuelto en Stagger; chips de filtro rápido (Todos/Disponibles/por marca) — pueden filtrar client-side el set destacado (opcional) o linkear a /vehiculos?...; encabezado con link. Estado vacío TXT-022.
- blocks/TrustBar.tsx (actualizar) — usa Counter por métrica.
- src/components/ui/Skeleton usage: definí VehicleCardSkeleton para estado carga (paridad Fase 2).

INSTRUCCIONES
1. VehicleCard final con hover lift (CSS preferido) + focus-visible en toda la card + estado vendido con overlay.
2. Stagger + Counter (client leaves) con reduced-motion.
3. FeaturedCatalog con stagger y chips; TrustBar con contador.
4. Verificá: hover eleva la card; foco por teclado marca toda la card; contador anima una vez; vendido se ve distinto.
5. Ampliá e2e: ≥6 cards en SEC-03; cada card con estado/precio/año/km/transmisión; click navega al slug correcto; contador termina en el valor final (asegurar valor visible tras animación); screenshots SEC-02/03 en 3 bp × 2 temas; reduced-motion → contador muestra valor directo.
6. Suites verdes.

QUÉ NO HACER
- Lista blanca: VehicleCard.tsx, Stagger.tsx, Counter.tsx, FeaturedCatalog.tsx, TrustBar.tsx, (Skeleton usage).
- PROHIBIDO: animar layout, clientizar la card entera si CSS alcanza, badge solo por color, hex en className, más de un primary, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Grid destacado con ≥6 cards, stagger al entrar, lift en hover, focus-visible; contador anima 0→valor una vez; vendido diferenciado.
- e2e/a11y/tokens/content/lint/typecheck verdes; screenshots actualizados.
- CLAUDE.md §3 (VehicleCard/stagger/counter), §8. Commit: `git commit -m "Step 013: catalogo-destacado-vehiclecard-stats"`.

RUNBOOK
- Contador salta o no termina en valor → asegurá que el estado final quede seteado al valor exacto tras rAF; en e2e esperá a que el texto sea el final.
- Lift causa jank → animá solo transform/box-shadow; will-change:transform si necesario.
- Card link con contenido interactivo anidado → mantené un solo <a>; el chevron es decorativo.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual 3 bp × 2 temas: cards premium, stagger, lift, contador, vendido. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 14/21 — Cómo funciona + Diferenciales + Testimonios + FAQ (skin, SEC-04/05/06/07)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
- Catálogo destacado final (13). Ahora las 4 secciones de contenido a skin final, con el Accordion accesible real (CMP-05) para FAQ. Cubre SEC-04,05,06,07, CMP-05 Accordion, ANM-09 (expand), TXT-030-069.
- Leé CLAUDE.md + design-system/MASTER.md + ARQUITECTURA.md. Skills:
  * arquitectura-headless, guardian-espacial-tipografico.
  * design-engineer-motion (ANM-09 expand; accordion teclado; reveal/stagger reuso).
  * ui-ux-pro-max: `... search.py "pasos features testimonios faq acordeón oscuro" --domain style --stack react`.

PRECONDICIÓN
- Suites verdes.

OBJETIVO
- 4 secciones pulidas con reveal/stagger; FAQ con Radix Accordion (single collapsible, primero abierto, teclado, aria-expanded, expand animado ANM-09).

PAYLOAD (TXT verbatim — ya en content; verificá render)
- SEC-04 (CNT-07): título "Comprar tu auto es simple" (TXT-030); pasos 1 "Busca y filtra"/"Encuentra el auto ideal por marca, año, precio y kilometraje." (031/032), 2 "Revisa la ficha"/"Fotos grandes, datos completos y estado real de cada unidad." (033/034), 3 "Consulta por WhatsApp"/"Un toque y hablas con un asesor sobre ese auto exacto." (035/036). Línea conectora sutil desktop.
- SEC-05 (CNT-08): "Por qué elegir Vértice" (TXT-040) + 4 features (041-048) con icono en contenedor bg-muted redondeado.
- SEC-06 (CNT-09): 3 testimonios (050-055) con Avatar determinístico, nombre, ubicación, estrellas (rating), cita. 3 col desktop / apilado o carrusel mobile.
- SEC-07 (CNT-10): faqTitulo + Accordion de 5 (060-069), primero abierto, max-w-3xl centrado.

PLAN DE ARCHIVOS
- src/components/ui/Accordion.tsx (CMP-05, 'use client') — Radix Accordion type single collapsible defaultValue primer item. Trigger: pregunta + chevron que rota. Content animado en altura vía Radix data-state + CSS (ANM-09) o Framer; reduced-motion → sin animación de altura. aria-expanded, headings correctos.
- blocks/HowItWorks.tsx (actualizar) — skin final, Reveal + Stagger, línea conectora desktop (decorativa, border).
- blocks/Differentiators.tsx (actualizar) — skin final, iconos en contenedor redondeado, Stagger.
- blocks/Testimonials.tsx (actualizar) — skin final, Card + Avatar + estrellas (lucide Star con relleno por rating), Stagger.
- blocks/Faq.tsx (actualizar) — usa Accordion.

INSTRUCCIONES
1. Accordion.tsx con Radix; verificá teclado (Enter/Espacio abre/cierra, Tab navega), aria-expanded, solo el seleccionado expandido (single).
2. Actualizá las 4 secciones a skin final con Reveal/Stagger.
3. Estrellas: rating→N estrellas llenas; aria-label "Calificación 5 de 5".
4. Ampliá e2e: SEC-04 exactamente 3 pasos numerados; SEC-05 4 features; SEC-06 3 testimonios con avatar (mismo seed→mismo avatar, verificable por atributo); SEC-07 accordion navegable por teclado + aria-expanded correcto (abrir uno cierra el default). Screenshots de las 4 en 3 bp × 2 temas; reduced-motion → expand sin animación de altura.
5. Suites verdes.

QUÉ NO HACER
- Lista blanca: Accordion.tsx, HowItWorks.tsx, Differentiators.tsx, Testimonials.tsx, Faq.tsx, e2e updates.
- PROHIBIDO: animar height con layout thrash (usá técnica de Radix/transform), múltiples items abiertos (es single), hex en className, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- 4 secciones skin final; FAQ accordion accesible (teclado, aria-expanded, primero abierto, single). Reveal/stagger presentes; reduced-motion respetado.
- e2e/a11y/tokens/content/lint/typecheck verdes; screenshots actualizados.
- CLAUDE.md §3 (secciones de contenido + Accordion), §8. Commit: `git commit -m "Step 014: secciones-contenido-accordion"`.

RUNBOOK
- Accordion no navega por teclado → usá Radix Accordion nativo, no divs; no override de tabindex.
- Expand con salto → animá con grid-rows/transform, no height:auto directo; Radix da data-state para CSS.
- Estrellas parciales (4.9 es de stats, no testimonios) → testimonios usan enteros (rating 5).
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual 3 bp × 2 temas: pasos con conector, features con iconos, testimonios con avatares/estrellas, FAQ accordion. Teclado en FAQ probado. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 15/21 — Formularios end-to-end + página de gracias (SEC-08, FRM-01/02)  [CAPACIDAD: ALTO]

CONTEXTO
- Secciones de contenido finales (14). Ahora los formularios funcionales por Server Actions hasta data/leads.jsonl + redirect a /gracias. Cubre SEC-08, FRM-01 contacto, FRM-02 tasación, CNT-12 leads, CMP-03 Field (uso), CMP-04 Modal (drawer tasación opcional), TXT-070-089e/107-109.
- Leé CLAUDE.md + ARQUITECTURA.md. graphify para content/leads (zod schemas del prompt 04) y actions. Skills:
  * arquitectura-headless (a11y de formularios, labels, errores asociados).
  * design-engineer-motion (estados idle/enviando/éxito/error; spinner en botón loading).
  * ui-ux-pro-max: `... search.py "formulario contacto validación estados accesible" --domain ux --stack react`.

PRECONDICIÓN
- Suites verdes.

OBJETIVO
- FRM-01 (contacto, en SEC-08) y FRM-02 (tasación, en nav "Vende tu auto"/footer) funcionando end-to-end: validación cliente+servidor (zod), honeypot, append a data/leads.jsonl, evento lead_submit, redirect a /gracias?tipo=. Errores inline sin navegar.

PAYLOAD (TXT verbatim)
FRM-01 campos: nombre (label TXT-073 "Nombre", ph TXT-074 "Tu nombre", req, 2-60, err TXT-080); telefono (TXT-075/076, req, 7-20, err TXT-081); email (TXT-077 "Email (opcional)"/TXT-078, opcional, err TXT-082); mensaje (TXT-079 "Mensaje", req, 5-600, err TXT-083); privacidad (checkbox TXT-085 "Acepto la política de privacidad.", req true, err TXT-083b "Debes aceptar la política de privacidad."); website (honeypot oculto). Botón "Enviar consulta" (TXT-089). Enviando: "Enviando…" (TXT-086). Error banner: "No pudimos enviar tu consulta. Inténtalo de nuevo." (TXT-084).
FRM-02 campos: nombre (073/074), telefono (075/076), marcaAuto (label TXT-087 "Marca de tu auto", ph TXT-088 "Ej: Toyota", req 2-40), modeloAuto (TXT-089a "Modelo"/TXT-089b "Ej: Corolla", req 1-60), anioAuto (TXT-089c "Año", ph "2019", req 1990-2026, err TXT-083c), kmAuto (TXT-089d "Kilometraje", ph "50000", req 0-1000000, err TXT-083d), privacidad (085/083b), honeypot. Botón "Quiero vender mi auto" (TXT-089e).
SEC-08: título "¿Tienes una consulta?" (TXT-070), subtítulo "Déjanos tus datos y te contactamos, o escríbenos directo por WhatsApp." (TXT-071), alternativa "o escríbenos por WhatsApp" (TXT-072). Desktop 2 columnas (texto+WhatsApp / formulario).
/gracias: título "¡Gracias por tu consulta!" (TXT-107), texto "Recibimos tus datos. Un asesor te contactará muy pronto." (TXT-108), CTA "Seguir viendo autos" (TXT-109)→/vehiculos.

PLAN DE ARCHIVOS
- src/lib/actions/leads.ts ('use server') — submitContacto(prevState, formData) y submitTasacion(prevState, formData). Cada una: parseá con el zod schema (del prompt 04), si honeypot 'website' no vacío → retorná éxito silencioso sin escribir (anti-bot), si inválido → return {errors}, si válido → construí Lead (form_type, createdAt ISO, userAgent de headers()), appendLead(lead), trackEvent server o flag para cliente, redirect(`/gracias?tipo=contacto|tasacion`). appendLead(lead): asegura dir data/ (mkdir recursivo), append de JSON.stringify(lead)+"\n" a process.env.LEADS_FILE || 'data/leads.jsonl'. Comentario: en F2 appendLead → payload.create({collection:'leads',data}).
- src/components/blocks/ContactForm.tsx ('use client') — usa useActionState(submitContacto). Field (CMP-03) por campo. Estados: idle/enviando(botón loading aria-busy TXT-086)/error(banner TXT-084, conserva valores). honeypot input oculto (aria-hidden, tabIndex -1, autocomplete off). Errores inline por campo (aria-invalid/aria-describedby).
- src/components/blocks/TasacionForm.tsx ('use client') — igual con submitTasacion. Vive en un CMP-04 Modal/drawer accesible abierto desde nav "Vende tu auto" y/o inline en footer (#tasacion). Definí la ubicación (recomendado: sección #tasacion en home + trigger en nav/footer que hace scroll o abre modal). Documentá la decisión en CLAUDE.md §5.
- src/components/ui/Modal.tsx (CMP-04, 'use client') — Radix Dialog reusable (overlay bg-background/70 backdrop-blur, panel bg-popover shadow-lg rounded-lg, entrada spring ANM-05 scale 0.96→1; reduced-motion opacity solo; focus trap, Esc, restaura foco). Sirve para tasación mobile/drawer y filtros (prompt 16).
- blocks/ContactCta.tsx (SEC-08, actualizar) — 2 columnas con texto+WhatsApp + ContactForm; id="contacto".
- (frontend)/gracias/page.tsx (actualizar) — mensaje según ?tipo.
- .env: LEADS_FILE=data/leads.jsonl (ya en .env.example). data/ en .gitignore.

INSTRUCCIONES
1. Confirmá zod schemas en content/leads.ts; si faltan, agregalos.
2. leads.ts Server Actions + appendLead (mkdir + append). userAgent vía headers().
3. Modal.tsx (CMP-04) reusable.
4. ContactForm y TasacionForm client con useActionState; estados completos; honeypot; errores accesibles.
5. Ubicá tasación (#tasacion + trigger nav/footer). Actualizá SEC-08.
6. gracias por tipo.
7. Ampliá e2e (@smoke para el happy path):
   - Contacto válido: completa campos, submit → aparece línea en data/leads.jsonl con form_type:"contacto" y redirige a /gracias (verificar TXT-107). Leer el archivo y assert JSON.
   - Contacto inválido (nombre vacío): muestra errores inline, NO navega.
   - Honeypot lleno: no escribe línea, no error visible.
   - Tasación válida: escribe form_type:"tasacion", redirige.
   - Screenshots del form idle/error en 3 bp × 2 temas.
   Limpiá data/leads.jsonl entre tests (o usá LEADS_FILE temporal en la config de test).
8. Suites verdes.

QUÉ NO HACER
- Lista blanca: lib/actions/leads.ts, blocks/ContactForm.tsx, blocks/TasacionForm.tsx, ui/Modal.tsx, blocks/ContactCta.tsx, gracias/page.tsx, content/leads.ts (si falta schema), e2e updates.
- PROHIBIDO: enviar leads a un endpoint externo/api interno (es Server Action + archivo), NEXT_PUBLIC_ en nada sensible, hex en className, tocar (payload)/collections, instalar Payload.

CRITERIO DE ACEPTACIÓN
- Contacto y tasación válidos escriben línea correcta en data/leads.jsonl y redirigen a /gracias; inválidos muestran errores inline sin navegar; honeypot silencioso.
- e2e (incluye lectura del jsonl) verde; a11y/tokens/content/lint/typecheck verdes; screenshots.
- CLAUDE.md §3 (forms+actions), §5 (ubicación tasación), §8. Commit: `git commit -m "Step 015: formularios-leads-gracias"`.

RUNBOOK
- redirect() lanza en Server Action → es normal (throw de NEXT_REDIRECT); no lo captures en try/catch que lo trague.
- useActionState no actualiza → firma (prevState, formData) y estado inicial correcto; el form usa action={formAction}.
- data/ no existe → appendLead debe mkdir recursivo antes de append.
- Test lee jsonl viejo → configurá LEADS_FILE a un temp por test y borralo en afterEach.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Forms probados hasta data/leads.jsonl (ambos tipos) + redirect; errores inline; honeypot. Checklist visual 3 bp × 2 temas. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 16/21 — Catálogo /vehiculos: FilterSidebar por URL (skin, SEC-09)  [CAPACIDAD: ALTO]

CONTEXTO
- Forms listos (15). Ahora el catálogo completo con filtros que escriben searchParams (URL) y la página server-render los respeta. Cubre SEC-09, CMP-15 FilterSidebar, CMP-04 Modal (drawer mobile), ANM-04 (drawer), TXT-090-093b. Mitiga R5 (filtros server-first).
- Leé CLAUDE.md + design-system/MASTER.md + ARQUITECTURA.md. graphify para lib/vehiculos.filterVehiculos y Modal. Skills:
  * arquitectura-headless (fieldset/legend, checkboxes reales, aria-live).
  * design-engineer-motion (drawer ANM-04; estados de control).
  * ui-ux-pro-max: `... search.py "filtros sidebar facetas catálogo drawer mobile" --domain ux --stack react`.

PRECONDICIÓN
- Suites verdes.

OBJETIVO
- FilterSidebar client que actualiza searchParams (router.replace) → server re-render filtra. Marca (checkbox múltiple), Estado, Transmisión, Precio (rango), Año (rango); botón "Limpiar filtros"; contador de resultados con aria-live; drawer en mobile (Modal). Vacío TXT-093 + limpiar. Indexable/compartible.

PAYLOAD (TXT verbatim)
- SEC-09: título "Catálogo de vehículos" (TXT-090), contador "{n} vehículos disponibles" (TXT-091 patrón), orden "Ordenar por" (TXT-092), vacío "No encontramos autos con esos filtros. Prueba ampliar tu búsqueda." (TXT-093), limpiar "Limpiar filtros" (TXT-093b).
- Grupos filtro: Marca (CNT-05, checkbox múltiple → ?marca=toyota&marca=ford), Estado (Disponible/Reservado/Vendido → ?estado=), Transmisión (Manual/Automática → ?transmision=), Precio (rango min/max → ?precioMin&precioMax), Año (rango → ?anioMin&anioMax). Orden: precio asc/desc, año desc, km asc → ?orden=.
- Wireframes: mobile título+contador, botón "Filtros" abre drawer, select orden, grid 1 col; tablet grid 2 col filtros en drawer; desktop sidebar sticky izquierda + grid 3 col con contador/orden arriba.

PLAN DE ARCHIVOS
- src/components/ui/FilterSidebar.tsx (CMP-15, 'use client') — lee searchParams (useSearchParams), cada cambio hace router.replace(pathname+'?'+params, {scroll:false}) → server re-render. fieldset/legend por grupo; checkboxes reales; botón limpiar (borra params); dispara trackEvent('filter_apply',{filtro,valor}). En mobile se monta dentro de Modal (drawer, ANM-04 translateX desde derecha/abajo).
- src/components/ui/SortSelect.tsx ('use client') — select de orden que setea ?orden.
- src/components/ui/ResultsCount.tsx — muestra contador con aria-live="polite" (TXT-091). Puede ser server (recibe n) con aria-live en el contenedor.
- (frontend)/vehiculos/page.tsx (actualizar) — RSC: parsea searchParams → filterVehiculos + orden; layout sidebar (desktop sticky) + grid VehicleCard; contador; vacío TXT-093 + limpiar; drawer trigger mobile.

INSTRUCCIONES
1. FilterSidebar client con searchParams → router.replace (no push, para no llenar historial; scroll:false).
2. Page server lee y filtra; contador = length del resultado; coincide con cards.
3. Drawer mobile con Modal (CMP-04) + ANM-04; sticky desktop.
4. Limpiar filtros resetea URL.
5. Ampliá e2e:
   - Aplicar Marca=Toyota → URL ?marca=toyota, solo Toyota en grid, contador coincide.
   - Estado=Disponible → sin vendidos/reservados.
   - Combinar dos marcas → ?marca=toyota&marca=honda.
   - Filtro sin resultados → TXT-093 + botón limpiar; limpiar restaura.
   - URL compartible: navegar directo a /vehiculos?marca=ford server-render correcto.
   - Screenshots catálogo (con/sin filtros, vacío) en 3 bp × 2 temas; drawer mobile abierto.
6. Suites verdes.

QUÉ NO HACER
- Lista blanca: FilterSidebar.tsx, SortSelect.tsx, ResultsCount.tsx, vehiculos/page.tsx, e2e updates.
- PROHIBIDO: mantener filtros solo en client-state (deben ir a la URL), fetch a /api interno, scroll jump al filtrar (usá scroll:false), hex en className, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Filtrar actualiza la URL; server-render respeta params; contador coincide con cards; compartible/indexable; vacío con limpiar; drawer mobile accesible.
- e2e (URL + contador + compartible) verde; a11y (fieldset/legend, aria-live)/tokens/content/lint/typecheck verdes; screenshots.
- CLAUDE.md §3 (FilterSidebar, R5 mitigado), §8. Commit: `git commit -m "Step 016: catalogo-filtros-url"`.

RUNBOOK
- Filtro no re-renderiza server → asegurá que la page lee searchParams (dinámica) y que el client hace router.replace, no setState local.
- Historial se llena → usá replace, no push.
- aria-live no anuncia → el contenedor del contador debe existir antes y cambiar su texto (no montarse de cero).
- Checkbox múltiple marca → serializá varios ?marca= y parseá a array en server.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual 3 bp × 2 temas: sidebar sticky, drawer mobile, contador, vacío. Filtros probados por URL y compartibles. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 17/21 — Detalle del vehículo: Gallery + SpecList + WhatsApp + relacionados (skin, SEC-10/11/12)  [CAPACIDAD: ALTO]

CONTEXTO
- Catálogo con filtros listo (16). Ahora el detalle a skin final: galería accesible, ficha con specs, CTA WhatsApp (inline + flotante) que arma el mensaje, relacionados. Cubre SEC-10,11,12, CMP-16 Gallery, CMP-17 WhatsAppButton, CMP-18 SpecList, ANM-06 (slide galería), ANM-07 (pulso flotante), TXT-094-099h.
- Leé CLAUDE.md + design-system/MASTER.md + ARQUITECTURA.md. graphify para lib/whatsapp, VehicleCard. Skills:
  * arquitectura-headless (galería role/labels, dl semántico, target ≥44px).
  * design-engineer-motion (ANM-06 slide; ANM-07 pulso; skeleton aspect fijo).
  * ui-ux-pro-max: `... search.py "galería producto detalle showroom cta flotante" --domain style --stack react`.

PRECONDICIÓN
- Suites verdes.

OBJETIVO
- SEC-10 galería inmersiva (imagen principal aspect fijo cero CLS + thumbs, teclado/flechas/swipe, ANM-06); SEC-11 ficha (H1 modelo+año, PriceTag, badge, SpecList, descripción, WhatsAppButton inline + flotante ANM-07 al salir el inline de viewport, mensaje con {modelo} y {id}, evento whatsapp_vehiculo_click); SEC-12 relacionados (3 VehicleCard, TXT-099b). Estado vendido: CTA TXT-099; reservado: CTA activo.

PAYLOAD (TXT verbatim)
- Gallery alt: "Foto de {modelo} {año}" (TXT-094). Una sola imagen → sin thumbs/flechas. Carga → Skeleton aspect fijo.
- SpecList (dl): Kilometraje (TXT-095) valor formatKm; Transmisión (TXT-099f) valor Automática/Manual (TXT-099g/h); Año; Marca; Estado (badge). Iconos lucide + num-tabular en km/año.
- WhatsApp: mensaje base "Hola, me interesa el {modelo} (ID {id}) que vi en su catálogo. ¿Sigue disponible?" (TXT-097). CTA disponible/reservado: "Consultar por este vehículo" (TXT-098). CTA vendido: "Consultar disponibilidad similar" (TXT-099) — sigue enlazando a WhatsApp con contexto. Evento whatsapp_vehiculo_click {vehiculoId, modelo, origen}.
- SEC-12: "También te puede interesar" (TXT-099b).
- Badges: Disponible/Reservado/Vendido (TXT-099c/d/e).

PLAN DE ARCHIVOS
- src/components/ui/Gallery.tsx (CMP-16, 'use client' leaf, dynamic import donde aplique) — imagen principal (VehicleRender del item de galería, aspect fijo) + thumbs. Navegación: flechas, teclado ←/→, swipe (pointer), click thumb. Transición slide ANM-06 (translateX ±100%, opacity); reduced-motion → corte directo. role="group" aria-roledescription="galería", botones con label, thumb activo aria-current, alt en cada imagen. Una imagen → sin controles.
- src/components/ui/SpecList.tsx (CMP-18) — <dl> con dt/dd; icono + label + valor; num-tabular en km/año. RSC.
- src/components/ui/WhatsAppButton.tsx (CMP-17, 'use client' para el flotante y el evento) — variantes 'inline' y 'flotante'. Construye buildWhatsappUrl(site.whatsappNumero, modelo, id, site.whatsappMensajeBase). <a> con aria-label descriptivo, icono MessageCircle, target ≥44px, dispara whatsapp_vehiculo_click. Flotante: fixed z-flotante, aparece cuando el inline sale de viewport (IntersectionObserver), pulso ANM-07 (scale 0.9→1 + loop suave); reduced-motion → sin pulso.
- (frontend)/vehiculos/[slug]/page.tsx (actualizar) — usa Gallery, SpecList, WhatsAppButton (inline + flotante), Related. Dispara vehiculo_view (client leaf pequeño o en el WhatsApp/analytics mount). Desktop: galería ~60% izquierda + ficha sticky derecha. Vendido → badge + CTA TXT-099.
- src/components/blocks/Related.tsx (SEC-12) — getRelacionados(v,3) en VehicleCard, título TXT-099b.

INSTRUCCIONES
1. Gallery accesible con teclado/flechas/thumbs/swipe; aspect fijo (cero CLS); ANM-06; una-imagen sin controles.
2. SpecList <dl> semántico.
3. WhatsAppButton inline + flotante; mensaje con {modelo}/{id}; evento; vendido cambia CTA a TXT-099 pero sigue enlazando WhatsApp.
4. Related con 3 distintos del actual.
5. vehiculo_view al entrar al detalle.
6. Ampliá e2e:
   - Cambiar imagen (thumb/flecha/teclado) actualiza principal SIN CLS; badge corresponde al estado; alt presente.
   - WhatsApp href = wa.me/5215555555555?text=... con {modelo} e {id} correctos (decodificar y assert contiene modelo y id).
   - Vehículo vendido (hyundai-tucson-2021): badge "Vendido", CTA texto TXT-099, href WhatsApp presente.
   - Flotante aparece al scrollear más allá del inline; reduced-motion sin pulso.
   - Relacionados: 3 distintos, cada uno enlaza a su detalle.
   - Screenshots detalle (galería, ficha, flotante) en 3 bp × 2 temas.
7. Suites verdes.

QUÉ NO HACER
- Lista blanca: Gallery.tsx, SpecList.tsx, WhatsAppButton.tsx, blocks/Related.tsx, vehiculos/[slug]/page.tsx, e2e updates.
- PROHIBIDO: imagen sin dimensión (CLS), animar layout, WhatsApp sin {modelo}/{id}, badge solo color, hex en className, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Galería cambia imagen sin CLS con teclado/thumbs; ficha con SpecList y badge correcto; WhatsApp arma wa.me con {modelo}/{id} y dispara evento; flotante aparece al salir el inline; vendido con CTA TXT-099; relacionados 3 distintos.
- e2e (href WhatsApp, CLS, estados) verde; a11y (galería/dl/labels)/tokens/content/lint/typecheck verdes; screenshots.
- CLAUDE.md §3 (detalle completo), §8. Commit: `git commit -m "Step 017: detalle-gallery-whatsapp-relacionados"`.

RUNBOOK
- CLS en galería → wrapper con aspect-ratio fijo; Skeleton mismas dimensiones.
- wa.me sin encode → encodeURIComponent del text; verificá {modelo}/{id} sustituidos, no literales.
- Flotante no aparece/desaparece mal → IntersectionObserver sobre el botón inline; toggle por isIntersecting.
- Swipe rompe scroll → usá pointer events con umbral; no bloquees scroll vertical.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual 3 bp × 2 temas: galería, ficha, flotante, relacionados; estados disponible/reservado/vendido. WhatsApp probado (href correcto). Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 18/21 — SEO, OG por código, JSON-LD, sitemap/robots, analítica, legales y 404 (skin)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
- El sitio funciona end-to-end (17). Falta la capa de descubribilidad/compartibilidad y el cierre de páginas legales/404/error con estilo. Cubre AST-04 (OG), metas TXT-110-121, JSON-LD, sitemap/robots/canonical, analítica (eventos), CNT-13 render legales, TXT-100/100b/105/106.
- Leé CLAUDE.md + ARQUITECTURA.md. graphify para content/legal, lib/analytics. Skills: arquitectura-headless (headings semánticos, un h1/página), guardian-espacial-tipografico.

PRECONDICIÓN
- Suites verdes.

OBJETIVO
- Metadata API por página (títulos/descripciones TXT), OG image por next/og (AST-04), JSON-LD (AutoDealer home / Vehicle+Offer detalle), sitemap.ts + robots.ts + canonical, favicon/theme-color, wrapper trackEvent activo en los 6 eventos, legales/404/error con skin final. Verificar que todos los eventos de conversión disparan.

PAYLOAD (TXT verbatim — metas)
- / : title TXT-110 "Vértice Automotores — Autos usados verificados"; desc TXT-111.
- /vehiculos : title TXT-112; desc TXT-113.
- /vehiculos/[slug] : title patrón TXT-114 "{modelo} {año} — Vértice Automotores"; desc patrón TXT-115 "{modelo} {año}, {km} km, {transmisión}. Verificado por Vértice Automotores. Consulta por WhatsApp.".
- /gracias : title TXT-116; desc TXT-117; noindex.
- /privacidad : title TXT-118. /terminos : title TXT-119.
- OG: marca TXT-120 "Vértice Automotores", claim TXT-121 "Autos usados verificados"; en detalle modelo+año+precio.
- JSON-LD detalle (Vehicle+Offer, priceCurrency MXN, availability según estado: disponible→InStock, reservado→LimitedAvailability, vendido→SoldOut/OutOfStock). Home: AutoDealer (LocalBusiness) con nombre, dirección (TXT-102), horarios, telefono.
- 404: TXT-105/106/100b. error: TXT-100/100b.
- Eventos (§9): whatsapp_vehiculo_click, lead_submit, search_submit, filter_apply, vehiculo_view, theme_toggle. Verificá que cada uno llama trackEvent con el payload correcto.

PLAN DE ARCHIVOS
- Metadata: exportá `metadata`/`generateMetadata` en cada page (/, /vehiculos, /vehiculos/[slug], /gracias con robots:{index:false}, /privacidad, /terminos). Usá NEXT_PUBLIC_SITE_URL para canonical/metadataBase.
- src/app/(frontend)/opengraph-image.tsx (raíz) — ImageResponse 1200×630, fondo grafito, logo, TXT-120/121. Y opengraph-image en /vehiculos/[slug] con modelo+año+precio (generateImageMetadata o archivo por ruta).
- src/lib/seo.ts — helpers buildTitle, jsonLdVehicle(v), jsonLdDealer(site). 
- Inyectar JSON-LD con <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data)}}/> (dato propio, no input de usuario → permitido; documentá en check:tokens excepción).
- src/app/(frontend)/sitemap.ts — todas las rutas + getAllSlugs. robots.ts — allow, sitemap URL, /gracias disallow opcional.
- app/icon + theme-color en metadata (por tema: usar metadata.themeColor con media prefers-color-scheme, colores --background de cada tema).
- src/lib/analytics.ts (actualizar) — trackEvent robusto; confirmá que se llama en QuickSearch (search_submit), FilterSidebar (filter_apply), WhatsAppButton (whatsapp_vehiculo_click), forms (lead_submit), detalle (vehiculo_view), ThemeToggle (theme_toggle). Sin ANALYTICS_ID → no-op (sin script externo).
- Legales/404/error: pulido visual (ya tienen content).

INSTRUCCIONES
1. Metadata por página con canonical; /gracias noindex.
2. OG images por next/og (home + detalle).
3. seo.ts + JSON-LD en home y detalle.
4. sitemap.ts + robots.ts.
5. icon + theme-color por tema.
6. Auditá los 6 eventos: agregá los que falten; verificá payloads.
7. Ajustá check-tokens.sh para permitir dangerouslySetInnerHTML SOLO en JSON-LD y themeScript (constantes/dato propio), documentado.
8. Ampliá e2e:
   - <title> por ruta correcto; meta description presente; /gracias noindex.
   - JSON-LD válido en detalle (parse del script, @type Vehicle, price, availability por estado).
   - OG image responde 200 en /opengraph-image.
   - sitemap.xml incluye todos los slugs; robots.txt referencia sitemap.
   - Eventos: interceptá trackEvent (o dataLayer) y verificá search_submit, filter_apply, whatsapp_vehiculo_click, lead_submit, vehiculo_view, theme_toggle.
   - Screenshots legales/404 en 3 bp × 2 temas.
9. Suites verdes.

QUÉ NO HACER
- Lista blanca: metadata en pages, opengraph-image.tsx (2), lib/seo.ts, sitemap.ts, robots.ts, lib/analytics.ts, check-tokens.sh (excepción JSON-LD), legales/404/error tweaks, e2e updates.
- PROHIBIDO: cargar script de analítica externo si ANALYTICS_ID vacío, NEXT_PUBLIC_ en secretos, dangerouslySetInnerHTML con input de usuario, Google Fonts CDN, hex en className, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Metas correctas por ruta; OG 200; JSON-LD válido (home dealer, detalle vehicle+offer); sitemap con slugs; robots ok; theme-color por tema; los 6 eventos disparan con payload correcto; sin script externo si sin ID.
- e2e (títulos, JSON-LD, OG, sitemap, eventos) verde; a11y (un h1/página, jerarquía)/tokens/content/lint/typecheck verdes.
- CLAUDE.md §3 (SEO/OG/analítica), §5 (excepción JSON-LD en tokens), §8. Commit: `git commit -m "Step 018: seo-og-jsonld-analitica-legales"`.

RUNBOOK
- OG image error de fuente → next/og necesita fuente embebida; cargá el woff de Space Grotesk como ArrayBuffer o usá fuente del sistema documentada.
- JSON-LD marcado por check:tokens → excepción explícita para type="application/ld+json".
- title dinámico no cambia → usá generateMetadata async con params en detalle.
- Evento no dispara → verificá que el handler llama trackEvent antes de navegar (para <a> WhatsApp, en onClick).
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist: metas por ruta, OG visual (abrí la imagen), JSON-LD válido, sitemap/robots, 6 eventos, legales/404 skin. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
```

---

```text
Prompt 19/21 — QA GATE del producto: animaciones, accesibilidad, Lighthouse  [CAPACIDAD: ALTO]

CONTEXTO
- El producto está completo en features (12-18). Este gate verifica las capas transversales: TODAS las animaciones (ANM-01..11) con prefers-reduced-motion, axe cero en todas las vistas/estados, y los budgets de Lighthouse del §10 contra el build. Corrige lo que falle.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: webapp-testing; design-engineer-motion (auditar movimiento); ui-ux-pro-max validación UX final `... search.py "auditoría performance accesibilidad motion" --domain ux --stack react`.

PRECONDICIÓN
- Todas las suites deben correr. Este prompt las endurece.

OBJETIVO
- Auditar y dejar en verde: ANM-01..11 (comportamiento normal y reduced-motion), axe cero serias/críticas en todas las vistas y estados (menús/modales/drawer/accordion abiertos, ambos temas), Lighthouse Perf≥90/A11y≥95/BP≥95/SEO≥95 mobile contra next build && next start.

INSTRUCCIONES
1. Auditoría de animaciones (tabla §6). Para cada ANM verificá disparador, props (solo transform/opacity), y reduced-motion:
   ANM-01 reveal, 02 stagger, 03 lift card, 04 mobile menu, 05 modal, 06 galería, 07 pulso flotante, 08 cambio tema, 09 accordion, 10 contador, 11 shimmer skeleton.
   E2E con emulación prefers-reduced-motion: reveal sin translate, stagger sin delay, lift solo shadow, menú/modal fade, galería corte directo, flotante sin pulso, accordion sin animación de altura, contador valor directo, shimmer estático.
2. Verificá que ninguna animación anima layout (solo transform/opacity); cero jank.
3. axe (test:a11y) en: home (ambos temas), /vehiculos (con drawer de filtros abierto), detalle (galería), formularios (con errores visibles), menú mobile abierto, modal tasación abierto, accordion abierto. Cero serias/críticas.
4. Teclado completo: nav, menú, filtros, galería, accordion, formularios; focus-visible siempre; skip-link funciona.
5. Lighthouse CI: `npm run build && npm run test:lh` (lhci autorun contra start). Asegurá budgets. Optimizá si falta: JS inicial home ≤130KB gz, CSS ≤40KB gz; RSC-first (solo las hojas listadas son client); dynamic import de Gallery/Modal; next/font preload; imágenes/renders con dimensión (CLS 0).
6. Core Web Vitals: LCP<2.5s, CLS<0.1, INP<200ms (Lighthouse + asserts).
7. Corregí cada hallazgo; reejecutá hasta verde.

QUÉ NO HACER
- PROHIBIDO: bajar budgets para pasar, desactivar reglas de axe sin justificación documentada, agregar features nuevas, tocar (payload)/collections. Solo hardening.

CRITERIO DE ACEPTACIÓN
- ANM-01..11 correctas y con reduced-motion verificadas por e2e. axe cero serias/críticas en todas las vistas/estados/temas. Lighthouse Perf≥90/A11y≥95/BP≥95/SEO≥95. CWV dentro de budget.
- test:e2e + test:a11y + test:lh + tokens + content + lint + typecheck TODOS verdes.
- CLAUDE.md §7 (gate producto), §10-equivalente (budgets cumplidos), §8. Commit: `git commit -m "Step 019: qa-gate-producto-motion-a11y-lh"`.

RUNBOOK
- Perf <90 → revisá JS client innecesario (clientización de más), dynamic import, tamaño de renders SVG; medí bundle con next build output.
- CLS >0.1 → renders/galería sin aspect-ratio; fuente sin size-adjust/preload.
- axe contraste → usá el token correcto por tema (los del LDD son AA).
- reduced-motion no respetado en alguna ANM → agregá el guard useReducedMotion/@media.
- ANTI-THRASHING: máx 3 intentos por hallazgo; si uno resiste, PENDIENTE CRÍTICO documentado.

AUTOVALIDACIÓN Y CIERRE
- Todas las suites verdes; budgets cumplidos; reduced-motion en las 11 ANM; axe 0. CLAUDE.md actualizado. Commit exacto. Reporte honesto con números de Lighthouse.
```

---

```text
Prompt 20/21 — QA integral contra el LDD (cross-engine)  [CAPACIDAD: ALTO]

CONTEXTO
- Penúltimo prompt. Verificación integral del LDD completo: suites en Chromium+Firefox+WebKit, DoD §13 punto por punto, paridad responsive (390/768/1440 +320/1920), ambos temas AA, cobertura de todos los IDs.
- Leé CLAUDE.md + ARQUITECTURA.md + el LDD §13 (DoD). Skills: webapp-testing; ui-ux-pro-max validación final.

PRECONDICIÓN
- Gate del producto verde (19).

OBJETIVO
- Correr la suite completa en los 3 engines; recorrer el DoD del §13 como checklist verificado con evidencia; confirmar cobertura de IDs; dejar todo en verde y documentado para el gate humano.

INSTRUCCIONES
1. Habilitá Firefox y WebKit en playwright.config (projects) e instalá: `npx playwright install --with-deps firefox webkit`.
2. Corré `npm run test:e2e` en los 3 engines. Corregí divergencias cross-engine (foco, formatos, backdrop-blur fallback).
3. DoD §13 — verificá con evidencia cada ítem:
   [ ] Todos los TXT renderizados tal cual; cero lorem/TBD (check:content + revisión).
   [ ] FRM-01 y FRM-02 escriben lead válido y redirigen a /gracias (e2e lee jsonl).
   [ ] Ambos temas AA (axe + tablas §4).
   [ ] Responsive con paridad de contenido/conversión en 390/768/1440 (+320/1920), cero scroll horizontal.
   [ ] Filtros de /vehiculos en URL, server-render correcto, compartibles.
   [ ] WhatsApp arma mensaje con {modelo} e {id} y dispara evento.
   [ ] Cero errores de consola; lint y typecheck en cero.
   [ ] Presupuestos Lighthouse (Perf≥90, A11y≥95, BP≥95, SEO≥95).
   [ ] REVISION.md-ready (se cierra en 21).
4. Cobertura de IDs: recorré la matriz (SEC/CMP/CNT/FRM/ANM/AST/TXT) y confirmá que cada uno está implementado y verificado. Registrá en CLAUDE.md §3 una tabla de cobertura final.
5. Paridad responsive: e2e assert cero scroll horizontal en 320/390/768/1440/1920 en /, /vehiculos, detalle; CTA primario visible y contenido crítico presente por breakpoint.
6. Revisión visual: set completo de screenshots (todas las secciones × 3 bp × 2 temas) — abrí y compará contra los wireframes del LDD §3. Una sección que no coincide NO está terminada; corregila.
7. Todo verde.

QUÉ NO HACER
- PROHIBIDO: features nuevas, ocultar fallos cross-engine con skips, tocar (payload)/collections. Solo verificación y correcciones.

CRITERIO DE ACEPTACIÓN
- test:e2e verde en Chromium+Firefox+WebKit; test:a11y/test:lh/tokens/content/lint/typecheck verdes. DoD §13 completo con evidencia. Matriz de IDs 100% cubierta. Paridad responsive en 5 anchos.
- CLAUDE.md §3 (cobertura final), §7 (QA integral), §8. Commit: `git commit -m "Step 020: qa-integral-crossengine"`.

RUNBOOK
- WebKit: backdrop-blur o :has diferencias → fallback (bg sólido) documentado; verificá foco/labels.
- Firefox: formato de número/fecha → forzá locale es-MX en Intl.
- Screenshot no coincide con wireframe → corregí layout/skin.
- ANTI-THRASHING: máx 3 intentos por hallazgo; PENDIENTE CRÍTICO documentado si resiste.

AUTOVALIDACIÓN Y CIERRE
- 3 engines verdes; DoD punto por punto; matriz cubierta; paridad responsive; screenshots revisados vs wireframes. CLAUDE.md actualizado. Commit exacto. Reporte honesto (cualquier PENDIENTE explícito para el revisor).
```

---

```text
Prompt 21/21 — Build de producción + cierre de Fase 1  [CAPACIDAD: ALTO]

CONTEXTO
- Último prompt. QA integral verde (20). Se produce el build de producción, se corre la suite contra ese build, se escribe el README parcial y el resumen para el revisor humano. Este producto va directo al gate.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: ninguna nueva; graphify `. --update --code-only` al cierre.

PRECONDICIÓN
- QA integral (20) verde.

OBJETIVO
- `next build && next start` sin errores; suite E2E (smoke al menos) contra el build de producción; README parcial (instalación, estructura, qué llega en Fase 2); REVISION.md / resumen para el gate en CLAUDE.md §Estado. Confirmar que NO hay rastros de Fase 2 (Payload/collections) ni páginas _dev en producción.

INSTRUCCIONES
1. `npm run build` — cero errores/warnings bloqueantes. Revisá el output de tamaños (JS home ≤130KB gz, CSS ≤40KB gz); si excede, optimizá.
2. `npm run start` y corré `npm run test:e2e:smoke` (y a11y) contra el server de producción (baseURL prod). Verde.
3. Quitá o excluí del build las páginas _dev (movelas fuera de (frontend) o gating por env; no deben ser accesibles en prod). Verificá que /_dev/* devuelve 404 en prod.
4. Confirmá ausencia de Fase 2: no hay (payload), src/collections, DATABASE_URI/PAYLOAD_SECRET activos (solo comentados en .env.example), ni dependencia de Payload.
5. Escribí README.md parcial:
   - Instalación (`npm install`, fuentes en public/fonts, `.env` desde `.env.example`, `npm run dev`).
   - Scripts disponibles.
   - Estructura de carpetas (resumen).
   - Contrato de contenido (src/content = CMS-Ready) y cómo editar textos.
   - Arnés de verificación (cómo correr cada suite).
   - Qué llega en Fase 2 (Payload + PostgreSQL diseñado desde este código; appendLead→payload.create; galeria→upload; globals/colecciones ya modelados 1:1).
6. Escribí REVISION.md (o CLAUDE.md §Estado) para el revisor humano:
   - Qué está terminado (por IDs/DoD), evidencia (suites verdes, números Lighthouse, screenshots en shots/).
   - Decisiones tomadas (versiones, ubicación tasación, textos de UI no-guion como faqTitulo/"Preguntas frecuentes", cualquier PENDIENTE).
   - Cómo revisar (rutas, temas, flujos de conversión: WhatsApp y formularios).
   - Qué NO se tocó (Fase 2).
7. `graphify . --update --code-only` para actualizar el knowledge graph.
8. Corré la batería final completa una vez más: lint, typecheck, check:tokens, check:content, test:e2e (o smoke), test:a11y, test:lh. Todo verde.
9. Commit final.

QUÉ NO HACER
- Lista blanca: README.md, REVISION.md, ajustes de exclusión de _dev, package.json si falta script, CLAUDE.md.
- PROHIBIDO: dejar páginas _dev accesibles en prod, introducir Payload/collections, bajar budgets, features nuevas, dejar PENDIENTES sin declarar.

CRITERIO DE ACEPTACIÓN
- `next build` limpio; `next start` + smoke/a11y verdes contra prod; _dev inaccesible (404); sin rastros de Fase 2; README.md y REVISION.md completos; graphify actualizado.
- Batería final completa verde. CLAUDE.md §Estado con resumen para el revisor. Commit: `git commit -m "Step 021: build-produccion-cierre-fase1"`.

RUNBOOK
- Build falla por tipo/uso de API server en client → corregí boundaries RSC/client.
- Bundle excede budget → dynamic import, revisá clientización, tamaño de SVG renders.
- _dev accesible en prod → movelas fuera de la ruta o gating por NODE_ENV; confirmá 404.
- graphify no instalado → registrá SKILL FALTANTE y seguí (no bloquea el cierre).
- ANTI-THRASHING: máx 3 intentos; PENDIENTE CRÍTICO documentado si algo resiste.

AUTOVALIDACIÓN Y CIERRE
- Build prod + suite contra prod verdes; _dev fuera; sin Fase 2; README/REVISION listos; graphify actualizado; batería final verde. CLAUDE.md §Estado completo. Commit exacto. Reporte final honesto: estado del DoD, números de Lighthouse, PENDIENTES si los hay, y "listo para gate de revisión humana".
```

---

## Notas de cierre

- **Cobertura total garantizada:** la matriz (§3) asigna cada `SEC/CMP/CNT/FRM/ANM/AST/TXT` a ≥1 prompt. `TXT-160/161` (copys de marketplace) no se renderizan en el sitio F1; quedan documentados en `CLAUDE.md §5` para la venta del template / Fase 2.
- **Esqueleto primero:** prompts 01-10 dejan el flujo completo navegable (estructural), gate 11. Skin y profundidad 12-18. Gates 11 y 19. QA integral 20. Build + cierre 21.
- **Ejecutor básico:** cada prompt trae sus datos verbatim (tokens, TXT, esquemas, dataset, código de referencia de lo no trivial) — cero dependencia del LDD en ejecución.
- **Reglas duras del orquestador** recordadas en cada "Qué NO hacer" + `npm run check:tokens` antes de reportar.
