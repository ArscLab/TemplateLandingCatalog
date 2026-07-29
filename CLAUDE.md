# CLAUDE.md — Blueprint 1: Sistema para Autolotes (Catálogo Visual)

Contexto persistente del proyecto para los agentes del pipeline.

## 1. Reglas de arquitectura

**Leé `ARQUITECTURA.md` en la raíz ANTES de escribir código.** Contiene el stack
obligatorio (Next.js App Router + Tailwind + shadcn/Radix + Framer Motion), la
estructura de carpetas exacta, las reglas de seguridad y las reglas de diseño de las
skills. El orquestador verifica varias de esas reglas mecánicamente tras cada paso.

## 2. Fase actual

- **Fase 2 — CMS (en curso):** integración de Payload CMS + PostgreSQL sobre el frontend YA APROBADO. El shape de datos de `src/content/` es el contrato: las colecciones lo replican 1:1 y los seeds provienen de sus valores. Prohibido rediseñar la UI aprobada.
- ~~Fase 1 — Frontend (terminada y aprobada)~~: solo `(frontend)`, componentes, bloques y
  `src/content/` tipado. NO instalar Payload, NO crear `(payload)` ni `src/collections/`
  ni tocar bases de datos: eso ocurre en la Fase 2, tras la revisión humana.

## 3. Estado del proyecto / sistemas implementados

**Paso 031 completo — Migración grupo D: catálogo /vehiculos + /vehiculos/[slug] + Related.**
Cuarto grupo migrado de `src/content` a Payload vía Local API. `/vehiculos/page.tsx` resuelve en un `Promise.all`:
`find('vehiculos',{where:{_status:published},sort:'order',limit:1000})`, `findGlobal('uiLabels')`,
`find('marcas',{sort:'order'})` y `findGlobal('sectionHeadings')` (único origen real de `catalogoTitulo` — NO vive
en `uiLabels`, a diferencia de lo que sugería el prompt). `/vehiculos/[slug]/page.tsx` resuelve
`find('vehiculos',{where:{slug,_status:published},limit:1})` + `notFound()` si vacío, luego
`findGlobal('uiLabels')`/`findGlobal('site')`/`findGlobal('sectionHeadings')`, resuelve `marca` (relación, con el
mismo fallback `typeof === 'object'` que usa `Hero` para `vehiculoDestacado`) y arma `whatsappUrl` con
`buildWhatsappUrl` usando `vehiculo.codigo` (NO `vehiculo.id`: el id de Payload es numérico interno, `codigo` es la
clave de negocio "v-001" que espera el mensaje de WhatsApp — confirmado con `detalle.spec.ts`, que matchea "v-001"/
"v-008" literal en el href decodificado).
**`filterVehiculos` (lib/vehiculos.ts):** pasó a genérico `<T extends {marca,estado,transmision,precio,anio,
kilometraje}>(vehiculos: T[], params)` — misma lógica de filtro/orden, ahora recibe la lista por parámetro en vez
de leer el fixture global; la page normaliza `marca` (relación Payload) a `codigo` (string) antes de filtrar, para
que siga matcheando los mismos query params (`?marca=toyota`) que hoy escribe `FeaturedCatalog`/`FilterSidebar`.
**Related.tsx** dejó de consultar (`getRelacionados`, eliminado de `lib/vehiculos.ts` por quedar sin caller) y pasó
a ser puramente presentacional (`relacionados: Vehiculo[]`, `titulo: string`); la consulta vive en `[slug]/page.tsx`
replicando el criterio EXACTO de Fase 1 (misma marca O precio ±15%, excluyendo el vigente) vía `where:{or:[...]}` +
`sort:'order'` + `limit:3` — el prompt sugería sólo "misma marca", pero eso rompía `detalle.spec.ts` (Corolla sólo
tiene 1 par de marca — Hilux — el test exige 3 relacionados); verificado que el resultado (Golf, Kicks, Duster) es
idéntico al que producía `getRelacionados` en Fase 1.
**`ResultsCount`/`WhatsAppButton`/`SpecList`** perdieron sus imports de `content/vehiculos`: `ResultsCount` recibe
`texto` ya interpolado (`uiLabels.catalogoContador.replace('{n}', ...)`, resuelto en la page); `WhatsAppButton`
recibe `ctaWhatsapp`/`ctaVendido`/`whatsappUrl` ya armados; `SpecList` recibe `labels: Pick<UiLabel, specLabel*|
estadoLabels|transmisionLabels|filtroLabels>`. `VehicleCard` NO se tocó (sigue con el `Pick<content.Vehiculo,…>`
documentado desde el grupo B: la consumen tanto bloques migrados como no migrados y `estado`/`transmisionLabels`
siguen siendo su única dependencia de contenido).
**Decisión (no-regresión, fuera de alcance SEO/Prompt 11):** `generateMetadata`, `generateStaticParams` y el
`<script type="application/ld+json">` de `[slug]/page.tsx` (además de `sitemap.ts`/`opengraph-image.tsx`, ya
fuera de alcance) siguen resolviendo con `getVehiculoBySlug`/`getAllSlugs` de `lib/vehiculos.ts` contra
`content/vehiculos` — mismo criterio ya aplicado a `jsonLdDealer()` en la home (grupo A). El JSON-LD usa el
`marcaNombre` YA resuelto contra Payload (no requiere el fixture de marcas).
**Verificado:** catálogo completo (12), `?marca=toyota` (2, Corolla+Hilux), contador interpolado correcto en ambos
casos; detalle Corolla con specs/badge/WhatsApp (`v-001` en el href) y 3 relacionados (Golf/Kicks/Duster);
Tucson (vendido) con CTA "Consultar disponibilidad similar" y `v-008` en el href. `catalog.spec.ts` 7/7 +
`detalle.spec.ts` 7/7 verdes; `npm run test:e2e:smoke` 60/60 verde; `check:content` 124/135 (sin cambios).
`typecheck` 0, `lint` 0. Grep: cero `fetch('/api')` nuevo; cero import de `content` en las 2 rutas ni en
`Related.tsx` (sólo `generateMetadata`/JSON-LD, documentado arriba como fuera de alcance).
**Graphify:** 855 nodos · 977 aristas · 101 comunidades.

**Paso 030 completo — Migración grupo C: ContactCta + ContactForm + TasacionForm + /gracias (solo copy visible).**
Tercer grupo migrado de `src/content` a Payload vía Local API — únicamente el copy VISIBLE del render; la Server
Action (`lib/actions/leads.ts`: honeypot, zod, `appendLead`, redirect) no se tocó. Home `page.tsx` agrega al
`Promise.all` del grupo B: `findGlobal('formCopy')` y `findGlobal('site')` (como `siteGlobal`, para no colisionar
con el `site` importado de `content/site` que sigue alimentando `export const metadata`, estático y fuera de
alcance). `ContactCta` ahora recibe `headings` (subset `Pick<SectionHeading, contactoCta*|tasacion*>`), `formCopy`
(objeto `FormCopy` completo, reenviado tal cual) y `site` (`Pick<Site, whatsappNumero|whatsappMensajeBase>`) —
resuelve el link de WhatsApp igual que antes pero con el número/mensaje de Payload. `ContactForm`/`TasacionForm`
cada uno tipa su propio `formCopy: Pick<FormCopy, …>` con el subconjunto que consume (`ContactCta` les reenvía el
objeto `FormCopy` completo; TypeScript lo acepta porque un objeto con más campos que los pedidos por `Pick` sigue
siendo asignable). `/gracias/page.tsx` pasó a ser un RSC que resuelve `getPayload` + `findGlobal('formCopy')` (antes
sólo leía `searchParams`) y usa `formCopy.graciasTitulo/Texto/Cta`; `metaGraciasTitulo/Descripcion` de `content/site`
se mantienen (metadata estática, no async, fuera de alcance).
**Decisión clave (no-regresión, CDD §4.5):** los `frmErr*`/`frmErrorBanner` que usa la validación server-side de la
Server Action NO se migraron — siguen siendo un fixture importado de `content/leads` dentro de `lib/actions/leads.ts`
(intacto, no tocado este paso). Los tres bloques y `/gracias` ya no importan NINGÚN valor de copy de `src/content`
(`ContactCta`/`ContactForm`/`TasacionForm` perdieron sus imports de `content/leads` y `content/site`; `gracias`
conservó solo `metaGraciasTitulo`/`metaGraciasDescripcion` para metadata).
**Verificado:** home renderizada contra Postgres muestra el copy real de CTA/forms (`curl` + grep: título CTA,
botones "Enviar consulta"/"Quiero vender mi auto"/"Vende tu auto", placeholders "Ej: Toyota"/"Ej: Corolla") y
`/gracias?tipo=contacto` muestra el mensaje de `formCopy`; `npm run test:e2e:smoke` 60/60 verde; `forms.spec.ts`
5/5 verde (incluye envío real FRM-01/FRM-02 a `data/leads.jsonl`, honeypot, errores inline, y el spec de
screenshots 3 breakpoints × 2 temas — detector de regresión visual ya que `shots/` no está trackeado en git).
`typecheck` 0, `lint` 0, `check:content` 124/135 (sin cambios). Cero `fetch('/api')` nuevo; grep confirma que los
3 bloques y `/gracias` no importan valores de copy de `src/content` salvo el `metaGracias*` documentado arriba.
**Graphify:** 854 nodos · 965 aristas · 116 comunidades.

**Paso 029 completo — Migración grupo B: listados de home (FeaturedCatalog, HowItWorks, Differentiators, Testimonials, Faq).**
Segundo grupo de bloques migrado de `src/content` a Payload vía Local API. Home `page.tsx` agrega a las consultas
del grupo A: `find` de `vehiculos` (`destacado:{equals:true}`, `_status:{equals:'published'}`, `sort:'order'`),
`steps`, `features`/`testimonials`/`faq` (con `_status:{equals:'published'}` — tienen `versions.drafts` a diferencia
de `steps`/`marcas`, que no) y `findGlobal('sectionHeadings')`; todo resuelto en el mismo `Promise.all` y pasado
como props. `FeaturedCatalog`/`HowItWorks`/`Differentiators`/`Testimonials`/`Faq` dejaron de importar `destacados`/
`steps`/`features`/`testimonials`/`faq`/títulos de `src/content` — solo `FeaturedCatalog` conserva el import de
`catalogoChipTodos`/`catalogoChipDisponibles` (labels de los chips "Todos"/"Disponibles": no existen como campo en

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env`
- `.env.example`
- `.gitignore`
- `.lighthouseci/assertion-results.json`
- `.lighthouseci/lhr-1784923695705.html`
- `.lighthouseci/lhr-1784923695705.json`
- `.lighthouseci/lhr-1784923706443.html`
- `.lighthouseci/lhr-1784923706443.json`
- `.lighthouseci/lhr-1784923716832.html`
- `.lighthouseci/lhr-1784923716832.json`
- `.lighthouseci/lhr-1784923727220.html`
- `.lighthouseci/lhr-1784923727220.json`
- `.lighthouseci/lhr-1784923737532.html`
- `.lighthouseci/lhr-1784923737532.json`
- `.lighthouseci/lhr-1784923748021.html`
- `.lighthouseci/lhr-1784923748021.json`
- `.lighthouseci/lhr-1784923758435.html`
- `.lighthouseci/lhr-1784923758435.json`
- `.lighthouseci/lhr-1784923769522.html`
- `.lighthouseci/lhr-1784923769522.json`
- `.lighthouseci/lhr-1784923781075.html`
- `.lighthouseci/lhr-1784923781075.json`
- `.lighthouseci/localhost--2026_07_24_03_51_37.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_37.report.json`
- `.lighthouseci/localhost--2026_07_24_03_51_48.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_48.report.json`
- `.lighthouseci/localhost--2026_07_24_03_51_59.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_59.report.json`
- `.lighthouseci/localhost--2026_07_24_14_21_15.report.html`
- `.lighthouseci/localhost--2026_07_24_14_21_15.report.json`
- `.lighthouseci/localhost--2026_07_24_14_21_26.report.html`
- `.lighthouseci/localhost--2026_07_24_14_21_26.report.json`
- `.lighthouseci/localhost--2026_07_24_14_21_37.report.html`
- `.lighthouseci/localhost--2026_07_24_14_21_37.report.json`
- `.lighthouseci/localhost--2026_07_24_15_23_03.report.html`
- `.lighthouseci/localhost--2026_07_24_15_23_03.report.json`
- `.lighthouseci/localhost--2026_07_24_15_23_16.report.html`
- `.lighthouseci/localhost--2026_07_24_15_23_16.report.json`
- `.lighthouseci/localhost--2026_07_24_15_23_27.report.html`
- `.lighthouseci/localhost--2026_07_24_15_23_27.report.json`
- `.lighthouseci/localhost--2026_07_24_20_06_06.report.html`
- `.lighthouseci/localhost--2026_07_24_20_06_06.report.json`
- `.lighthouseci/localhost--2026_07_24_20_06_17.report.html`
- `.lighthouseci/localhost--2026_07_24_20_06_17.report.json`
- `.lighthouseci/localhost--2026_07_24_20_06_28.report.html`
- `.lighthouseci/localhost--2026_07_24_20_06_28.report.json`
- `.lighthouseci/localhost--2026_07_24_20_08_07.report.html`
- `.lighthouseci/localhost--2026_07_24_20_08_07.report.json`
- `.lighthouseci/localhost--2026_07_24_20_08_18.report.html`
- `.lighthouseci/localhost--2026_07_24_20_08_18.report.json`
- `.lighthouseci/localhost--2026_07_24_20_08_28.report.html`
- `.lighthouseci/localhost--2026_07_24_20_08_28.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_47.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_47.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_58.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_58.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_22_08.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_22_08.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_37.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_37.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_48.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_48.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_58.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_58.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_38.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_38.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_48.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_48.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_59.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_59.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_39.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_39.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_49.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_49.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_59.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_59.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_19.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_19.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_30.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_30.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_41.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_41.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_09.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_09.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_19.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_19.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_30.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_30.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_11.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_11.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_24.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_24.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_36.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_36.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_10.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_10.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_21.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_21.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_32.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_32.report.json`
- `.lighthouseci/manifest.json`
- `.mcp.json`
- `ARQUITECTURA.md`
- `CDD.md`
- `CLAUDE.md`
- `LDD.md`
- `README.md`
- `REVISION.md`
- `code-digest.md`
- `data/leads.jsonl`
- `data/strings.json`
- `design-system/catalogoauto/MASTER.md`
- `docker-compose.yml`
- `e2e/a11y.spec.ts`
- `e2e/catalog.spec.ts`
- `e2e/content-sections.spec.ts`
- `e2e/detalle.spec.ts`
- `e2e/featured.spec.ts`
- `e2e/forms.spec.ts`
- `e2e/helpers.ts`
- `e2e/hero.spec.ts`
- `e2e/home.spec.ts`
- `e2e/motion.spec.ts`
- `e2e/qa-gate.spec.ts`
- `e2e/seo.spec.ts`
- `e2e/shell.spec.ts`
- `e2e/smoke.spec.ts`
- `eslint.config.mjs`
- `historial_prompts.md`
- `idea.md`
- `lighthouserc.cjs`
- `next-env.d.ts`
- `next.config.ts`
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
- `… (inventario truncado)`
