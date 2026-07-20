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
