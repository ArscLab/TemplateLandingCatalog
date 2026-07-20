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
