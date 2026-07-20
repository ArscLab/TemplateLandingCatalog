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
