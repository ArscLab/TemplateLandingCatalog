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
