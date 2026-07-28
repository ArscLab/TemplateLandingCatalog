Prompt 12/18 — Server Actions de leads → payload.create (retiro de data/leads.jsonl)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
El frontend ya lee todo de Payload. Falta migrar la PERSISTENCIA de los formularios: `submitContacto` y `submitTasacion` en `src/lib/actions/leads.ts` pasan de escribir `data/leads.jsonl` a `payload.create` (Local API con overrideAccess). Honeypot, zod, mapeo de errores, redirect y el `lead_submit` de /gracias: SIN cambios.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4.5) referencia. `graphify query "submitContacto submitTasacion appendLead leads.ts"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): mutación SOLO por Server Actions con `getPayload({config})` + `payload.create` (Local API) — cero `fetch('/api')`; secretos sin `NEXT_PUBLIC_`; `'use client'` solo hojas; sin Tailwind arbitrario/hex; sin CSS custom. Una violación invalida el paso.
NO-REGRESIÓN: honeypot, esquemas zod, mensajes de error por campo, redirect y UX IDÉNTICOS. Solo cambia dónde se guarda el lead.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada.

OBJETIVO
Reemplazar `appendLead()` (escribe jsonl) por `payload.create({ collection:'leads', ... , overrideAccess:true })`. Retirar `LEADS_FILE` de `.env.example`. Mantener los `frmErr*` como fixture importado de `content/leads` (constantes de validación server-only — decisión CDD §4.5).

CÓDIGO DE REFERENCIA (dentro de la Server Action, tras validar zod y descartar honeypot)
  import { getPayload } from 'payload'
  import config from '@payload-config'
  // ...
  const payload = await getPayload({ config })
  await payload.create({
    collection: 'leads',
    overrideAccess: true, // el visitante anónimo no está autenticado; la Action usa Local API con override
    data: {
      formType: lead.form_type,           // 'contacto' | 'tasacion'
      nombre: lead.nombre,
      telefono: lead.telefono,
      email: lead.email,
      mensaje: lead.mensaje,
      vehiculoInteres: lead.vehiculoInteres,
      marcaAuto: lead.marcaAuto,
      modeloAuto: lead.modeloAuto,
      anioAuto: lead.anioAuto,
      kmAuto: lead.kmAuto,
      privacidad: lead.privacidad,
      userAgent: lead.userAgent,
      status: 'nuevo',
    },
  })
  // Mantené el redirect('/gracias?tipo=...') y todo lo demás igual. Adaptá los nombres de campo al shape REAL del objeto `lead` de Fase 1 (mapeá form_type -> formType).

INSTRUCCIONES
1. graphify: leé `src/lib/actions/leads.ts` y el shape exacto del objeto lead + de dónde salen los `frmErr*`. 2. Reemplazá el cuerpo de `appendLead` (o su llamada) por `payload.create` con overrideAccess. 3. Eliminá el uso de `LEADS_FILE`/escritura a `data/leads.jsonl`; quitá `LEADS_FILE` de `.env.example`. 4. Dejá honeypot/zod/errores/redirect intactos; los `frmErr*` siguen importados de content/leads como fixture. 5. `npm run dev`: enviá ContactForm y TasacionForm; verificá en `/admin` → Contactos que aparecen con `status:nuevo` y los campos correctos (condicionales según tipo). 6. `CLAUDE.md`. 7. Commit.

QUÉ NO HACER
- No toques el markup/UX de los forms ni los textos. No cambies zod/honeypot/redirect. No expongas create público en REST.
- No uses `fetch('/api')`. No `NEXT_PUBLIC_` en secretos. Sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- Enviar contacto → 1 lead `formType:contacto, status:nuevo` en la base con nombre/telefono/email/mensaje/vehiculoInteres/privacidad/userAgent.
- Enviar tasación → 1 lead `formType:tasacion, status:nuevo` con marcaAuto/modeloAuto/anioAuto/kmAuto.
- Honeypot lleno → NO crea lead (igual que Fase 1). zod inválido → mismos mensajes de error, sin crear.
- `data/leads.jsonl` ya no se escribe; `LEADS_FILE` no está en `.env.example`.
- Specs forms Fase 1 + smoke verdes; typecheck 0; lint 0; grep cero `fetch('/api')`. `CLAUDE.md`; commit.

RUNBOOK
- create falla por access → falta `overrideAccess:true` → agregalo.
- campo required faltante (privacidad) → mapeo incompleto → completá el data.
- form_type vs formType → mapeá explícitamente.
- ECONNREFUSED → postgres abajo → `docker compose up postgres -d`.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
Envío verificado en admin (contacto+tasación); specs forms + smoke verdes; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 033: 033-server-actions-leads-payload-create`. Reporte honesto.
