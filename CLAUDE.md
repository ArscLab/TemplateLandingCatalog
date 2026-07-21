# CLAUDE.md — Blueprint 1: Sistema para Autolotes (Catálogo Visual)

Contexto persistente del proyecto para los agentes del pipeline.

## 1. Reglas de arquitectura

**Leé `ARQUITECTURA.md` en la raíz ANTES de escribir código.** Contiene el stack
obligatorio (Next.js App Router + Tailwind + shadcn/Radix + Framer Motion), la
estructura de carpetas exacta, las reglas de seguridad y las reglas de diseño de las
skills. El orquestador verifica varias de esas reglas mecánicamente tras cada paso.

## 2. Fase actual

- **Fase 1 — Frontend (en curso):** solo `(frontend)`, componentes, bloques y
  `src/content/` tipado. NO instalar Payload, NO crear `(payload)` ni `src/collections/`
  ni tocar bases de datos: eso ocurre en la Fase 2, tras la revisión humana.

## 3. Estado del proyecto / sistemas implementados

**Paso 015 completo:** **Formularios end-to-end + página de gracias** (SEC-08, FRM-01/02, CMP-03/04, CNT-12).
**Server Actions** nuevas: `src/lib/actions/leads.ts` (`'use server'`) — `submitContacto`/`submitTasacion`, firma
`(prevState, formData)`. Cada una: chequea el honeypot `website` PRIMERO (si viene lleno → `redirect` silencioso
a `/gracias` SIN escribir, anti-bot), valida con el zod schema del prompt 04 (`leadContactoSchema`/`leadTasacionSchema`
en `content/leads.ts`), y si es inválido devuelve `{ ok, errors }` mapeando cada issue a un mensaje por campo (TXT-080/081/082/083/083b/083c/083d).
Válido → arma el `Lead` (`form_type`, `createdAt` ISO, `userAgent` vía `await headers()`), `appendLead(lead)`
(mkdir recursivo + append de `JSON.stringify(lead)+"\n"` a `process.env.LEADS_FILE ?? "data/leads.jsonl"`), `trackEvent('lead_submit')`
y `redirect('/gracias?tipo=…')`. **Reglas Next aprendidas:** (1) un módulo `'use server'` **sólo exporta funciones async**
— `initialFormState` NO puede exportarse desde ahí (rompe con error boundary); el estado inicial vive como const en cada
form cliente; los `export type` sí (se borran). (2) `redirect()` lanza `NEXT_REDIRECT` a propósito → SIEMPRE fuera del
try/catch (el catch envuelve sólo `appendLead`, que ante fallo devuelve `formError` TXT-084). (3) números de formData:
`toNumber` mapea `""`→`NaN` para que `z.number()` rechace vacíos (coerción directa aceptaría `""`→0). **Nuevos**:
`ui/Modal.tsx` (CMP-04, `'use client'`) — Radix Dialog reusable (focus trap/Esc/restaura foco de Radix), overlay
`bg-background/70 backdrop-blur` `z-overlay`, panel `bg-popover` `z-modal` centrado con `inset-x-4 mx-auto max-w-md`
+ `-translate-y-1/2` (propiedad CSS `translate`, independiente del `transform` de Framer → componen), ANM-05 entra con
spring `modalMenu` scale 0.96→1 + fade (reduced-motion → sólo fade, scale fijo), `forceMount`+`AnimatePresence` animan
la salida; `aria-describedby={undefined}` sólo cuando no hay `description` (si la hay, Radix la asocia). `blocks/ContactForm.tsx`
(FRM-01, `'use client'`) — `useActionState(submitContacto)`; Field (CMP-03) por campo con `{...errorProps(msg)}` (spread
condicional: bajo `exactOptionalPropertyTypes` NO se pasa `error` como undefined), banner `role="alert"` TXT-084,
botón `loading={pending}` con texto TXT-086; honeypot `website` oculto (`hidden`, `aria-hidden`, `tabIndex -1`, `autoComplete off`).
`blocks/TasacionForm.tsx` (FRM-02, `'use client'`) — igual con `submitTasacion` dentro de un `Modal`; gestiona su propio
`open`; **ids de campo con prefijo `tasacion-`** para no colisionar con los del ContactForm que coexiste en el DOM cuando
el modal abre. **Ubicación de tasación (decisión §5):** el modal FRM-02 se dispara desde un botón "Vende tu auto" (CMP-04)
dentro de SEC-08 (`ContactCta.tsx`); el ancla `#tasacion` (sr-only, ya en `page.tsx`) precede a la sección, así el nav/footer
"Vende tu auto"→`/#tasacion` aterriza en la CTA de contacto donde vive el botón — sin duplicar el id `#tasacion` (que dispararía
axe). `ContactCta.tsx` (SEC-08) ahora RSC con 2 columnas: izq. título+subtítulo+WhatsApp+`<TasacionForm/>`; der. `<ContactForm/>`.
`gracias/page.tsx` lee `?tipo` y lo expone como `data-lead-tipo` (contacto|tasacion) — mismo copy para ambos (el guion no varía).
**e2e nuevo** (`e2e/forms.spec.ts`, `describe.configure({mode:"serial"})` + trunca `data/leads.jsonl` en `beforeEach`):
`@smoke` contacto válido → lee el jsonl y assert `form_type:"contacto"` + campos + redirect a /gracias (TXT-107, `data-lead-tipo`);
contacto inválido (nombre vacío) → error inline TXT-080 visible, NO navega, 0 leads; honeypot lleno (value seteado por `evaluate`
porque el input es `display:none`) → redirect silencioso pero 0 leads; tasación válida → `form_type:"tasacion"` con `anioAuto`/`kmAuto`
numéricos; screenshots idle/error del form en 3 bp × 2 temas. **Fix de arnés:** `helpers.ts shot()` ahora usa `caret:"initial"` —
el `caret:"hide"` default de Playwright inyecta `caret-color:transparent` inline en los inputs y, con formularios client hidratados
en home, esa mutación le gana a la hidratación bajo carga → falso positivo de "hydration mismatch" en consola (un usuario real nunca
lo ve). El e2e `@a11y` de Reveal reduced-motion pasó a `expect.poll` (leía el transform de una sola vez, racy bajo carga; ahora sondea
hasta asentar). **Checklist visual ok** (contact-form idle/error {mobile,tablet,desktop}×{dark,light}: labels, errores inline en
destructive, banner, modal centrado con overlay blur). **Verde:** lint 0, typecheck 0, check:tokens OK, check:content OK,
`test:e2e:smoke` 32 passed, `test:a11y` 11 passed, `test:e2e` 47 passed. **Cero deps nuevas** (`@radix-ui/react-dialog` ya estaba).
`.env.example` documenta `LEADS_FILE` (server-only, sin `NEXT_PUBLIC_`); `data/leads.jsonl` ya en `.gitignore`.

**Paso 014 completo:** **Cómo funciona + Diferenciales + Testimonios + FAQ, skin final** (SEC-04/05/06/07,
CMP-05, ANM-09). Un client leaf nuevo: **`Accordion.tsx`** (CMP-05) envuelve `@radix-ui/react-accordion`
(ya en `package.json`, sin instalar de nuevo): `Accordion`=`Root`, `AccordionItem`/`AccordionTrigger`
(chevron que rota 180° con `group-data-[state=open]:rotate-180`, foco visible)/`AccordionContent`. Radix
resuelve teclado (Tab/Enter/Espacio), `aria-expanded` y single-collapsible nativamente — el caller pasa
`type="single" collapsible`; sólo skin en el wrapper. **ANM-09 sin layout thrash:** el expand NO anima
`height: auto` directo (lo prohibía el RUNBOOK); usa la técnica de Radix — `AccordionContent` lleva
`data-accordion-content`, y `globals.css` define `@keyframes accordion-down/up` que animan la variable
`--radix-accordion-content-height` que Radix calcula, disparadas por `[data-accordion-content][data-state=...]`;
bajo `prefers-reduced-motion: reduce` la regla `animation: none` en un media query aparte anula el keyframe
(verificado leyendo `getComputedStyle(el).animationName === "none"`) — el contenido igual expande/colapsa,
solo sin la animación de altura. **`Faq.tsx`**: usa el nuevo Accordion, `defaultValue={faq[0]!.id}` (primero
abierto), envuelto en `Reveal` (título + acordeón con delay 0.1), `max-w-3xl` centrado. **`HowItWorks.tsx`**:
línea conectora sutil desktop-only (`hidden md:block`) — una barra `bg-border` `absolute inset-x-0 top-11`
detrás del grid (`relative z-10` en el `Stagger` la deja por encima); como las Card tienen fondo opaco, la
línea sólo se ve en los huecos entre cards (efecto "conectando" los círculos numerados sin recortar nada);
Stagger sobre las 3 cards. **`Differentiators.tsx`**: Stagger sobre las 4 features (icono en contenedor
`bg-muted` redondeado, sin cambios de estructura, solo revelado). **`Testimonials.tsx`**: las 5 estrellas
decorativas ahora van en un contenedor `role="img"` con `aria-label="Calificación {rating} de 5"` (reemplaza
el `<p className="sr-only">` anterior — un `role="img"` SÍ acepta `aria-label`, a diferencia del `<span>`
genérico que disparó axe en el paso 013); Stagger sobre las 3 cards. Las 4 secciones llevan `Reveal` en su
`<h2>`. **e2e nuevo** (`e2e/content-sections.spec.ts`): `@smoke` SEC-04 exactamente 3 pasos (título+número
×3, ni uno más); SEC-05 exactamente 4 `<h3>`; SEC-06 3 avatares (`role="img"` con iniciales) + calificación
`role="img"` ×3 + "mismo seed→mismo avatar" verificado comparando la clase (color determinístico por hash)
del avatar de Diego M. antes/después de un `reload()` (debe ser idéntica: función pura del seed, no random);
SEC-07 accordion: 5 triggers, primero `aria-expanded=true`/resto `false`, click en otro abre ESE y cierra el
default (single), teclado Enter/Espacio togglean, Tab avanza foco al siguiente trigger; `@a11y` reduced-motion
click abre igual pero `animationName === "none"`; screenshots de las 4 secciones en 3 bp × 2 temas. **Checklist
visual ok** (how-it-works/differentiators/testimonials/faq {mobile,tablet,desktop}×{dark,light}: conector
visible solo en huecos desktop y ausente en mobile, iconos en contenedor redondeado, avatares+estrellas+cita,
acordeón con chevron rotado en el abierto). **Verde:** lint 0, typecheck 0, check:tokens OK, check:content OK,
`test:e2e:smoke` 28 passed, `test:a11y` 11 passed, `test:e2e` 42 passed. Deps: `@radix-ui/react-accordion`
(única nueva; ya estaba en `package.json`/lockfile antes de este paso, solo se usa por primera vez acá).

**Paso 013 completo:** **Catálogo destacado + VehicleCard final + barra de confianza** (SEC-02, SEC-03,
CMP-13, ANM-02/03/10). Dos client leaves nuevos: **`Counter.tsx`** (ANM-10) anima 0→valor con
`requestAnimationFrame` + easeOutCubic la primera vez que entra en viewport (`useInView` once), set
exacto del valor final al terminar, soporta decimales (4.9→1 dec) y sufijo; bajo `useReducedMotion()`
muestra el valor directo. **A11y:** el número animado va `aria-hidden` y un hermano `sr-only` expone el
valor final (NO `aria-label` sobre un `<span>` genérico — la regla axe `aria-prohibited-attr` lo
prohíbe; hallazgo real encontrado y corregido en el gate). **`Stagger.tsx`** (ANM-02): envuelve hijos
en motion.divs y los revela escalonados (60ms/item, opacity+translateY, spring `reveal`) al entrar en
viewport (once); reduced-motion → sin traslación ni escalonado. **`VehicleCard.tsx`** (CMP-13 final,
sigue RSC — interacción por CSS, server-first): media VehicleRender 4:3 + badge de estado superpuesto →
modelo+año `text-h3` + km·transmisión → footer PriceTag + chevron; toda la card es un único `<a>`
(aria-label "Ver {modelo} {año}"); hover eleva `-translate-y-1` + `shadow-md` (ANM-03) y focus-visible
marca toda la card con ring, la traslación bajo `motion-safe`; estado **vendido** = overlay
`bg-background/50` sobre la media + badge "Vendido". Nuevo export `VehicleCardSkeleton` (paridad Fase 2,
usa CMP-06 Skeleton). **`TrustBar.tsx`**: cada métrica usa `Counter` (decimales derivados de
`Number.isInteger`). **`FeaturedCatalog.tsx`**: chips de filtro rápido ahora son LINKS al catálogo
filtrado por URL (Todos→/vehiculos, Disponibles→?estado=disponible, marca→?marca=id; pills bordeadas,
sin segundo primary compitiendo) + grid 1/2/3 de 7 destacados envuelto en `Stagger`. **Nota Tailwind
v4:** `-translate-y-1`/`scale` usan las propiedades CSS `translate`/`scale` (no `transform`); el e2e de
lift lee `getComputedStyle().translate`, no `.transform` (que queda `none`). **e2e ampliado**
(`e2e/featured.spec.ts`): `@smoke` ≥6 cards con estado/precio/año/km/transmisión + aria-label; click
navega al slug correcto; hover eleva (translate Y<0) y foco marca la card; contador VISIBLE
(`span[aria-hidden]`) termina en 300+/12/100%/4.9 (el `sr-only` no cuenta); `@a11y` contador
reduced-motion muestra valor directo; screenshots SEC-02/03 en 3 bp × 2 temas. **Checklist visual ok**
(featured/trustbar {mobile,tablet,desktop}×{dark,light}: cards premium alturas parejas, chips, contador
2×2→fila asentado, stagger; catálogo muestra VENDIDO atenuado por overlay + badge). **Verde:** lint 0,
typecheck 0, check:tokens OK, check:content OK, `test:e2e:smoke` 24 passed, `test:a11y` 10 passed,
`test:e2e` 36 passed. Cero deps nuevas.

**Paso 012 completo:** **Hero skin final + QuickSearch funcional** (SEC-01, CMP-14, ANM-01). Empieza el
skin. **Base de motion** nueva: `src/lib/motion.ts` (presets spring `reveal` {120/20}, `cardHover`
{300/24}, `modalMenu` {260/30/1} — módulo plano importable por server/client) + `revealVariants(reduced)`
(bajo prefers-reduced-motion el estado oculto NO desplaza, y:0). `src/components/blocks/Reveal.tsx`
(`'use client'`, hoja): wrapper Framer reutilizable que revela al entrar en viewport (`whileInView`,
`once`, opacity 0→1 + translateY 16→0, SOLO transform/opacity), respeta `useReducedMotion()`; lleva
`data-reveal` para tests. **`QuickSearch.tsx`** (CMP-14, `'use client'`, hoja): 3 selects (Marca CNT-05
+ "Todas", rango de Año, rango de Precio) + botón `Buscar`; `onSubmit` (Enter o click) construye la
query con `URLSearchParams` (marca, anioMin/anioMax, precioMin/precioMax), dispara `trackEvent('search_submit',
{marca,anio,precio})` y navega con `useRouter().push('/vehiculos?...')`; permite enviar vacío ("ver
todo"→`/vehiculos`); 4 estados por control (hover/focus-visible/active/disabled). Los rangos viven en
`hero.ts` como datos CMS-Ready (`quickSearchAnioRangos`/`quickSearchPrecioRangos` con `{value,label,
anioMin?,anioMax?}`/`{...,precioMin?,precioMax?}`; límites sin solaparse — bajo ≤250000, medio
250001-350000, alto ≥350001; 2022+/2020-2021/2018-2019/≤2017) + placeholders neutros (marca/anio/precio

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Graphify

- Último `graphify . --update --code-only` (paso 015): **618 nodos, 815 aristas, 52 comunidades**
  (11 archivos de código re-extraídos: actions/leads, ContactForm, TasacionForm, Modal, ContactCta,
  gracias, content/leads, helpers/hero e2e). Consultá dependencias con `graphify query "<pregunta>"`
  o `graphify explain "<X>"`.

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env.example`
- `.gitignore`
- `.mcp.json`
- `ARQUITECTURA.md`
- `CLAUDE.md`
- `LDD.md`
- `data/strings.json`
- `design-system/catalogoauto/MASTER.md`
- `e2e/a11y.spec.ts`
- `e2e/content-sections.spec.ts`
- `e2e/featured.spec.ts`
- `e2e/helpers.ts`
- `e2e/hero.spec.ts`
- `e2e/home.spec.ts`
- `e2e/qa-gate.spec.ts`
- `e2e/shell.spec.ts`
- `e2e/smoke.spec.ts`
- `eslint.config.mjs`
- `historial_prompts.md`
- `idea.md`
- `lighthouserc.js`
- `next-env.d.ts`
- `package-lock.json`
- `package.json`
- `playwright.config.ts`
- `postcss.config.mjs`
- `prompts/001-setup-versiones-fijadas-git-y-claude.md`
- `prompts/002-fundacion-visual-tokens-dual-tailwin.md`
- `prompts/003-contenido-estatico-globals-y-colecci.md`
- `prompts/004-contenido-de-vehiculos-helpers-de-da.md`
- `prompts/005-assets-por-codigo-logo-atmosfera-ren.md`
- `prompts/006-libreria-ui-base-canonicos-pricetag.md`
- `prompts/007-arnes-de-verificacion-playwright-che.md`
- `prompts/008-shell-navshell-mobilemenu-footershel.md`
- `prompts/009-todas-las-secciones-de-home-version.md`
- `prompts/010-rutas-de-catalogo-y-detalle-version.md`
- `prompts/011-qa-gate-del-esqueleto-navegable.md`
- `prompts/012-hero-quicksearch-skin-final-sec-01.md`
- `prompts/013-catalogo-destacado-vehiclecard-barra.md`
- `prompts/014-como-funciona-diferenciales-testimon.md`
- `prompts/015-formularios-end-to-end-pagina-de-gra.md`
- `prompts/016-catalogo-vehiculos-filtersidebar-por.md`
- `prompts/017-detalle-del-vehiculo-gallery-speclis.md`
- `prompts/018-seo-og-por-codigo-json-ld-sitemap-ro.md`
- `prompts/019-qa-gate-del-producto-animaciones-acc.md`
- `prompts/020-qa-integral-contra-el-ldd-cross-engi.md`
- `prompts/021-build-de-produccion-cierre-de-fase-1.md`
- `prompts-raw.md`
- `public/fonts/OFL.txt`
- `public/fonts/space-grotesk-latin-ext-wght-normal.woff2`
- `public/fonts/space-grotesk-latin-wght-normal.woff2`
- `scripts/check-content.ts`
- `scripts/check-tokens.sh`
- `src/app/(frontend)/error.tsx`
- `src/app/(frontend)/globals.css`
- `src/app/(frontend)/icon.svg`
- `src/app/(frontend)/layout.tsx`
- `src/app/(frontend)/not-found.tsx`
- `src/app/(frontend)/page.tsx`
- `src/app/(frontend)/tokens.css`
- `src/components/blocks/ContactCta.tsx`
- `src/components/blocks/Differentiators.tsx`
- `src/components/blocks/Faq.tsx`
- `src/components/blocks/FeaturedCatalog.tsx`
- `src/components/blocks/Hero.tsx`
- `src/components/blocks/HowItWorks.tsx`
- `src/components/blocks/Reveal.tsx`
- `src/components/blocks/Testimonials.tsx`
- `src/components/blocks/TrustBar.tsx`
- `src/components/ui/Accordion.tsx`
- `src/components/ui/Avatar.tsx`
- `src/components/ui/Badge.tsx`
- `src/components/ui/Button.tsx`
- `src/components/ui/Card.tsx`
- `src/components/ui/Counter.tsx`
- `src/components/ui/Field.tsx`
- `src/components/ui/FooterShell.tsx`
- `src/components/ui/Icon.tsx`
- `src/components/ui/MobileMenu.tsx`
- `src/components/ui/NavScroll.tsx`
- `src/components/ui/NavShell.tsx`
- `src/components/ui/PriceTag.tsx`
- `src/components/ui/QuickSearch.tsx`
- `src/components/ui/Skeleton.tsx`
- `src/components/ui/Stagger.tsx`
- `src/components/ui/ThemeToggle.tsx`
- `src/components/ui/VehicleCard.tsx`
- `src/content/announcement.ts`
- `src/content/errors.ts`
- `src/content/faq.ts`
- `src/content/features.ts`
- `src/content/hero.ts`
- `src/content/index.ts`
- `src/content/leads.ts`
- `src/content/legal.ts`
- `src/content/marcas.ts`
- `src/content/nav.ts`
- `src/content/site.ts`
- `src/content/stats.ts`
- `src/content/steps.ts`
- `src/content/testimonials.ts`
- `src/content/vehiculos.ts`
- `src/lib/analytics.ts`
- `src/lib/assets/Avatar.tsx`
- `src/lib/assets/BrandLogo.tsx`
- `src/lib/assets/HeroAtmosphere.tsx`
- `src/lib/assets/Logo.tsx`
- `src/lib/assets/VehicleRender.tsx`
- `src/lib/assets/seed.ts`
- `src/lib/fonts.ts`
- `src/lib/format.ts`
- `src/lib/motion.ts`
- `src/lib/theme-script.ts`
- `src/lib/utils.ts`
- `src/lib/vehiculos.ts`
- `src/lib/whatsapp.ts`
- `tailwind.config.ts`
- `tsconfig.json`
- `tsconfig.tsbuildinfo`
- `validation-report.md`
