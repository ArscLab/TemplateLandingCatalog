Prompt 09/18 — Migración grupo C: ContactCta + ContactForm + TasacionForm + /gracias  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Migrás el copy visible de la CTA y los formularios de home, más la página `/gracias`. IMPORTANTE: en este paso migra SOLO el COPY (labels/placeholders/errores visibles) desde `formCopy`/`sectionHeadings`/`site`. La lógica de submit (Server Action, honeypot, zod, redirect) NO se toca acá — eso es el Prompt 12.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4, §1.7) referencia. `graphify query "ContactCta ContactForm TasacionForm gracias copy props"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local en page RSC (el copy se trae en home page.tsx y en /gracias page.tsx y baja por props a los forms, que son client leaves), cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom. Una violación invalida el paso.
NO-REGRESIÓN: shape de props idéntico; UX de forms y textos EXACTOS.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Grupos A y B migrados.

OBJETIVO
Migrar copy de: `ContactCta` (sectionHeadings.contactoCta* + formCopy + site para WhatsApp), `ContactForm` (formCopy por prop), `TasacionForm` (formCopy por prop), `(frontend)/gracias/page.tsx` (formCopy.gracias*).

CONSULTAS LITERALES
En home page.tsx:
  const [headings, formCopy, site] = await Promise.all([
    payload.findGlobal({ slug:'sectionHeadings' }),
    payload.findGlobal({ slug:'formCopy' }),
    payload.findGlobal({ slug:'site' }),
  ])
  // ContactCta recibe contactoCtaTitulo/Subtitulo/Alternativa (headings), tasacionTitulo/Subtitulo (headings), site (whatsapp), y el copy de trigger (formCopy.frmTriggerTasacion).
  // ContactForm recibe el subconjunto frmLabel*/frmPh*/frmBoton*/frmErrorBanner de formCopy.
  // TasacionForm recibe frmLabel*Auto/frmPh*Auto/frmBotonTasacion/frmErrAnio/frmErrKm de formCopy.
En `(frontend)/gracias/page.tsx` (RSC):
  const formCopy = await payload.findGlobal({ slug:'formCopy' })
  // usa graciasTitulo/graciasTexto/graciasCta con el MISMO shape que hoy importa de content/leads.

NOTA CRÍTICA (no-regresión): los `frmErr*`/`frmErrorBanner` que usa la VALIDACIÓN server-side de la Server Action NO se migran acá; se mantienen como fixture importado de `content/leads` (decisión CDD §4.5). Acá solo migrás el copy VISIBLE del render. Los strings del fixture y los seeds de `formCopy` son el mismo valor (lo verifica check:content). No unifiques ni borres el fixture en este paso.

INSTRUCCIONES
1. graphify: shape de props de los 3 bloques y de /gracias. 2. Traé formCopy/headings/site en home page.tsx y en /gracias page.tsx. 3. Pasá el copy por props a ContactCta/ContactForm/TasacionForm con shape idéntico; quitá de esos bloques los imports de VALORES de copy de `src/content` (dejá el fixture de errores server-side donde está). 4. `npm run dev`: revisá CTA, ambos forms y /gracias. 5. Screenshots home + /gracias vs `shots/`. 6. `CLAUDE.md`. 7. Commit.

QUÉ NO HACER
- No toques la Server Action, ni honeypot, ni zod, ni redirect, ni `appendLead` (Prompt 12).
- No cambies el markup/estilo/UX de los forms ni el texto. No consultes Payload en hojas. No `fetch('/api')`.
- Sin `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- `npm run check:content` verde para CTA/forms/gracias contra render Payload.
- Specs Fase 1 de forms + smoke verdes; el envío del form sigue funcionando (aún escribe a jsonl — no se migró la persistencia).
- Screenshots home + /gracias sin diff vs `shots/`. grep: cero `fetch('/api')`; bloques sin imports de valores de copy. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- error banner distinto → mezclaste fixture server-side con copy migrado → dejá el fixture de errores intacto.
- /gracias sin texto → findGlobal no llega a la page → confirmá que es RSC (sin 'use client').
- prop faltante rompe el form → shape alterado → mapeá al shape original.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + specs forms + smoke verdes; screenshots vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 030: 030-migracion-grupoC-cta-forms-gracias`. Reporte honesto.
