Prompt 13/18 — Revalidación (ISR + on-demand) y draft/published  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Con todo migrado y los leads persistiendo, activás la revalidación: ISR piso 300s + hooks on-demand que revalidan al PUBLICAR. Y verificás draft→published de punta a punta.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4 Revalidación, §5 draft/published) referencia. `graphify query "frontend routes revalidate collections hooks"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom. Los hooks corren server-side. Una violación invalida el paso.
NO-REGRESIÓN: la revalidación no cambia el render; solo cuándo se actualiza. Sin cambios visuales.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Grupos A–E + leads migrados.

OBJETIVO
1) `export const revalidate = 300` en todas las rutas de `(frontend)`. 2) Hooks `afterChange`/`afterDelete` en colecciones/globals que llaman `revalidatePath` según el mapa. 3) Solo revalidar al publicar (status published), no en draft.

MAPA DE REVALIDACIÓN (implementá con un helper `revalidate` reutilizable)
- vehiculos, marcas → revalidatePath('/') + revalidatePath('/vehiculos') + revalidatePath('/vehiculos/[slug]','page').
- globals de home (hero, trustBar, sectionHeadings, announcement, nav, site, formCopy) → revalidatePath('/', 'layout').
- legal → revalidatePath('/privacidad') + revalidatePath('/terminos').
- formCopy → revalidatePath('/') + revalidatePath('/gracias').
- vehiculoDestacado (hero) y relacionados → revalidan '/' al publicar el vehículo referenciado.

CÓDIGO DE REFERENCIA (hook en una colección con drafts, p.ej. Vehiculos.ts)
  import { revalidatePath } from 'next/cache'
  hooks: {
    afterChange: [({ doc, previousDoc }) => {
      const isPublished = doc._status === 'published' // o doc.status==='published' según tu versión
      if (!isPublished) return doc
      revalidatePath('/'); revalidatePath('/vehiculos'); revalidatePath('/vehiculos/[slug]', 'page')
      return doc
    }],
    afterDelete: [({ doc }) => { revalidatePath('/'); revalidatePath('/vehiculos'); revalidatePath('/vehiculos/[slug]','page'); return doc }],
  }
  // Para globals, usá afterChange con revalidatePath('/', 'layout') (o las rutas específicas del mapa).
  // Importá revalidatePath dinámicamente si tu setup lo requiere para evitar acoplar el config a next/cache en contextos no-request; documentá la decisión.

E2E NUEVO (agregá a `e2e/cms.spec.ts` — parte draft/published; el login helper se completa en Prompt 15 si aún no existe):
  // 1) crear/editar un vehículo en draft → NO aparece en /vehiculos.
  // 2) publicarlo → aparece en /vehiculos tras revalidación.
  // 3) editar hero.headline y publicar → '/' refleja el nuevo headline; revertir.

INSTRUCCIONES
1. graphify: listá todas las rutas de (frontend) y confirmá el mecanismo status de tu versión (_status vs status). 2. Agregá `export const revalidate = 300` a cada ruta. 3. Agregá hooks afterChange/afterDelete por colección/global según el mapa, con guardia de publicado. 4. Escribí el E2E draft/published. 5. `npm run dev`: probá manualmente editar+publicar hero y un vehículo draft. 6. `CLAUDE.md`. 7. Commit.

QUÉ NO HACER
- No cambies el render ni los shapes. No revalides en draft. No uses `fetch('/api')`.
- Sin `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- Todas las rutas de (frontend) tienen `revalidate = 300` (grep).
- Editar y PUBLICAR hero.headline → '/' muestra el nuevo texto (E2E verde); revertido queda igual.
- Vehículo en draft ausente de /vehiculos; publicado presente (E2E verde).
- Suite Fase 1 + smoke verdes (revalidación no rompe render). typecheck 0; lint 0; grep cero `fetch('/api')`. `CLAUDE.md`; commit.

RUNBOOK
- cambio no se refleja → revalidatePath con patrón de ruta incorrecto → usá el `[slug]` + tipo 'page' correcto.
- revalida en draft → falta guardia isPublished → agregala.
- build error por next/cache en config → importá revalidatePath dentro del hook, no en top-level del config.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
E2E draft/published + suite Fase 1 + smoke verdes; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 034: 034-revalidacion-y-draft-published`. Reporte honesto.
