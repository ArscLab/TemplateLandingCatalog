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
