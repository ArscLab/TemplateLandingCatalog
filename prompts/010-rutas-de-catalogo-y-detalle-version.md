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
