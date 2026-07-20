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
