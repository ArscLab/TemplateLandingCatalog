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
