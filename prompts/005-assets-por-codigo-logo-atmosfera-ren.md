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
