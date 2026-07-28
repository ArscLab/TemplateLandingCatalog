Prompt 06/18 — Seeds 1:1 idempotentes desde src/content  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
El esquema está completo (11 colecciones + 10 globals) pero la base está vacía. Vas a escribir `src/seed/index.ts` (comando `npm run seed`) que compila los `export const` de `src/content/*` (que se conservan como fixtures) a la base, byte a byte. Sin migrar frontend todavía.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§3 y `seeds-map.json`) referencia. `graphify query "src/content exports shapes"` para confirmar los nombres reales de cada export. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local (el seed usa la Local API `getPayload({config})`), cero `fetch('/api')`, secretos sin `NEXT_PUBLIC_`, sin CSS/UI. El seed NO es UI. Una violación invalida el paso.
NO-REGRESIÓN: los seeds reproducen el contenido actual EXACTO. Prohibido "mejorar" un texto o perder un carácter.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · `npm run generate:types` OK.

REGLA DE DESEMPATE: el CDD manda; el CÓDIGO REAL desempata. Si un export de `src/content` difiere del CDD (un nombre de campo, una key), adaptate al código real, registrá la divergencia en `CLAUDE.md §Decisiones`, y NUNCA cambies el frontend para que calce con el CDD.

OBJETIVO
`npm run seed` inserta: 1 admin user + 9 globals de contenido + `trustBar` + 42 registros (12 vehiculos, 8 marcas, 4 features, 3 steps, 3 testimonials, 5 faq, 4 rangos año, 3 rangos precio). 0 leads. Idempotente (upsert por clave natural).

ORDEN DE INSERCIÓN (dependencias primero)
1. users (admin, por PAYLOAD_ADMIN_EMAIL/PASSWORD; si existe el email, no recrear).
2. globals independientes: site, nav, announcement, legal, trustBar, sectionHeadings, formCopy, uiLabels, errorPages (updateGlobal = upsert por naturaleza).
3. marcas (8) — antes que vehiculos.
4. vehiculos (12) — resuelve `marca` por `marcas.codigo`.
5. global hero — DESPUÉS de vehiculos (relación vehiculoDestacado → slug 'toyota-corolla-2021').
6. features(4), steps(3), testimonials(3), faq(5), searchRangosAnio(4), searchRangosPrecio(3).
7. leads: NUNCA se siembra.

ESQUELETO DE REFERENCIA (`src/seed/index.ts`)
  import 'dotenv/config'
  import { getPayload } from 'payload'
  import config from '../payload.config'
  import { site, /* metas SEO */ } from '../content/site'
  import { nav } from '../content/nav'
  import { announcement } from '../content/announcement'
  import { legal, legalActualizadoLabel } from '../content/legal'
  import { stats } from '../content/stats'
  import { hero, quickSearchLabels, quickSearchAnioRangos, quickSearchPrecioRangos } from '../content/hero'
  import { marcas } from '../content/marcas'
  import { vehiculos } from '../content/vehiculos'
  import { features } from '../content/features'
  import { steps } from '../content/steps'
  import { testimonials } from '../content/testimonials'
  import { faq } from '../content/faq'
  // + los frm*/gracias* y catalogo*/spec*/labels de content/leads y content/vehiculos
  // Ajustá cada import al NOMBRE REAL del export (verificado con graphify). Si difiere del CDD, registrá en CLAUDE.md.

  const run = async () => {
    const payload = await getPayload({ config })
    const fresh = process.argv.includes('--fresh')

    // helper upsert por colección/clave natural
    async function upsert(collection, key, keyValue, data) {
      const existing = await payload.find({ collection, where: { [key]: { equals: keyValue } }, limit: 1, overrideAccess: true })
      if (existing.docs[0]) {
        await payload.update({ collection, id: existing.docs[0].id, data, overrideAccess: true })
        return existing.docs[0].id
      }
      const created = await payload.create({ collection, data, overrideAccess: true })
      return created.id
    }

    // 1) admin user (idempotente por email)
    const adminEmail = process.env.PAYLOAD_ADMIN_EMAIL!
    const users = await payload.find({ collection: 'users', where: { email: { equals: adminEmail } }, limit: 1, overrideAccess: true })
    if (!users.docs[0]) {
      await payload.create({ collection: 'users', overrideAccess: true,
        data: { email: adminEmail, password: process.env.PAYLOAD_ADMIN_PASSWORD!, name: 'Administrador', role: 'admin' } })
    }

    // 2) globals: mapear cada export a los campos del global 1:1
    await payload.updateGlobal({ slug: 'site', overrideAccess: true, data: { ...mapSite(site), seo: { ogClaim, metaHomeTitulo, /* … con tokens literales para metaDetalle* */ } } })
    await payload.updateGlobal({ slug: 'nav', overrideAccess: true, data: nav })
    await payload.updateGlobal({ slug: 'announcement', overrideAccess: true, data: announcement })
    await payload.updateGlobal({ slug: 'legal', overrideAccess: true, data: mapLegal(legal, legalActualizadoLabel) }) // cuerpo: string[] -> [{parrafo}]
    await payload.updateGlobal({ slug: 'trustBar', overrideAccess: true, data: { items: stats.items } })
    await payload.updateGlobal({ slug: 'sectionHeadings', overrideAccess: true, data: mapHeadings(/* de features/steps/testimonials/faq/vehiculos/leads */) })
    await payload.updateGlobal({ slug: 'formCopy', overrideAccess: true, data: mapFormCopy(/* frm*/gracias* de content/leads */) })
    await payload.updateGlobal({ slug: 'uiLabels', overrideAccess: true, data: mapUiLabels(/* de content/vehiculos: labels/enums/orden */) })
    await payload.updateGlobal({ slug: 'errorPages', overrideAccess: true, data: mapErrorPages(/* de content/errors */) })

    // 3) marcas (upsert por codigo)
    const marcaIdByCodigo: Record<string,string> = {}
    for (const [i, m] of marcas.entries()) marcaIdByCodigo[m.codigo ?? m.id] = await upsert('marcas','codigo', m.codigo ?? m.id, { codigo: m.codigo ?? m.id, nombre: m.nombre, logoSeed: m.logoSeed, order: i })

    // 4) vehiculos (upsert por slug; marca -> relación por codigo)
    for (const [i, v] of vehiculos.entries()) {
      await upsert('vehiculos','slug', v.slug, {
        codigo: v.id ?? v.codigo, slug: v.slug, marca: marcaIdByCodigo[v.marca],
        modelo: v.modelo, anio: v.anio, precio: v.precio, kilometraje: v.kilometraje,
        transmision: v.transmision, estado: v.estado, combustible: v.combustible,
        descripcion: v.descripcion, galeria: v.galeria, destacado: v.destacado,
        fechaPublicado: v.fechaPublicado, order: i, _status: 'published',
      })
    }

    // 5) hero (después de vehiculos): resolver vehiculoDestacado por slug
    const heroSlug = hero.vehiculoDestacadoSlug ?? 'toyota-corolla-2021'
    const heroVeh = await payload.find({ collection:'vehiculos', where:{ slug:{ equals: heroSlug } }, limit:1, overrideAccess:true })
    await payload.updateGlobal({ slug:'hero', overrideAccess:true, data: { ...mapHero(hero, quickSearchLabels), vehiculoDestacado: heroVeh.docs[0].id } })

    // 6) features/steps/testimonials/faq/rangos (upsert por clave natural, con order = índice y _status:'published' donde haya drafts)
    for (const [i,f] of features.entries()) await upsert('features','codigo', f.id ?? f.codigo, { codigo: f.id ?? f.codigo, icono: f.icono, titulo: f.titulo, texto: f.texto, order: i, _status:'published' })
    for (const [i,s] of steps.items.entries()) await upsert('steps','numero', s.numero, { numero: s.numero, icono: s.icono, titulo: s.titulo, texto: s.texto, order: i })
    for (const [i,t] of testimonials.entries()) await upsert('testimonials','codigo', t.id ?? t.codigo, { codigo: t.id ?? t.codigo, nombre: t.nombre, ubicacion: t.ubicacion, texto: t.texto, avatarSeed: t.avatarSeed, rating: t.rating, order: i, _status:'published' })
    for (const [i,q] of faq.entries()) await upsert('faq','codigo', q.id ?? q.codigo, { codigo: q.id ?? q.codigo, pregunta: q.pregunta, respuesta: q.respuesta, order: i, _status:'published' })
    for (const [i,r] of quickSearchAnioRangos.entries()) await upsert('searchRangosAnio','value', r.value, { value: r.value, label: r.label, anioMin: r.anioMin, anioMax: r.anioMax, order: i })
    for (const [i,r] of quickSearchPrecioRangos.entries()) await upsert('searchRangosPrecio','value', r.value, { value: r.value, label: r.label, precioMin: r.precioMin, precioMax: r.precioMax, order: i })

    process.exit(0)
  }
  run().catch((e)=>{ console.error(e); process.exit(1) })

  // NOTA `--fresh`: si `fresh`, borrá antes las tablas de CONTENIDO (no users/leads) con payload.delete por colección, luego sembrá.
  // Los `map*` copian valor a valor SIN transformar texto. Para _status: si tu versión usa campo `status` explícito, usá status:'published'.

Agregá scripts a package.json: "generate:types":"payload generate:types", "seed":"tsx src/seed/index.ts", "payload":"payload".

INSTRUCCIONES
1. Confirmá con graphify los nombres reales de cada export y el shape de `stats.items`, `steps.items`, `hero.vehiculoDestacadoSlug`, claves `id` vs `codigo`. 2. Escribí `src/seed/index.ts` con los `map*` 1:1. 3. Agregá scripts. 4. `docker compose up postgres -d`; `npm run seed`. 5. Verificá por consulta: `payload.find` de counts (12/8/4/3/3/5/4/3) y globals no vacíos. 6. Corré `npm run check:content` RE-APUNTADO al render servido por Payload (ver criterio). 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No edites `src/content/*` (son fixtures) ni la UI ni los shapes. No siembres leads.
- No transformes textos: copia literal. No inventes campos.
- Nada de `fetch('/api')`, `NEXT_PUBLIC_` en secretos.

CRITERIO DE ACEPTACIÓN (100% mecánico)
- `npm run seed` termina 0; re-ejecutarlo NO duplica (counts idénticos: 12/8/4/3/3/5/4/3).
- Los 10 globals con datos (hero.vehiculoDestacado resuelto).
- `npm run check:content` VERDE contra el HTML servido por Payload (gate de fidelidad byte a byte). Para esto, si el frontend aún lee `src/content`, corré check:content igual (debe seguir verde) Y agregá una verificación mínima por consulta directa de que los textos sembrados coinciden con los fixtures; la validación contra render Payload completa se cierra en los prompts de migración (07–11). Documentá en CLAUDE.md el alcance del check en este paso.
- typecheck 0; lint 0; smoke verde. `CLAUDE.md`; commit.

RUNBOOK
- ECONNREFUSED :5432 → `docker compose up postgres -d`.
- "duplicate key" al re-sembrar → upsert mal (clave natural equivocada) → revisá el `where`.
- hero.vehiculoDestacado null → seed corrió antes que vehiculos → respetá el orden (vehiculos → hero).
- tipos desactualizados → `npm run generate:types`.
- export inexistente (nombre distinto al CDD) → adaptá al real y registrá divergencia en CLAUDE.md.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO` con el error literal.

AUTOVALIDACIÓN Y CIERRE
seed idempotente verificado; check:content verde; typecheck+lint+smoke; `graphify . --update --code-only`; `CLAUDE.md` (§Estado + §Decisiones divergencias); commit: `Step 027: 027-seeds-1a1-idempotentes`. Reporte honesto (counts + divergencias).
