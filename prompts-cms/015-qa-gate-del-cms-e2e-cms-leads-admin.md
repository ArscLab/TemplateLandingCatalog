Prompt 15/18 — QA gate del CMS (E2E CMS + leads-admin + draft/published, axe, validadores)  [CAPACIDAD: ALTO]

CONTEXTO
Todo el CMS está integrado. Ahora sellás el gate de Fase 2 en Chromium: la suite completa de Fase 1 sigue verde + los E2E nuevos del flujo CMS, axe, check:tokens y los validadores del orquestador. La corrida cross-engine contra Docker es el Prompt 17.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§8) referencia. Skill: `arquitectura-headless` + `webapp-testing` si está disponible.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')` en RSC, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom, tokens/escala 4-8pt intactos. Una violación invalida el paso.
NO-REGRESIÓN: la suite Fase 1 no se degrada; ni un test se afloja para "pasar".

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Integración 07–14 completa.

OBJETIVO
Agregar y dejar verdes: `e2e/cms.spec.ts` (login→editar→publicar→reflejar→revertir), `e2e/leads-admin.spec.ts` (enviar forms→leads en admin con status:nuevo→export CSV con filas), E2E draft/published (Prompt 13 ya lo esboza; consolidá acá). Script `test:e2e:cms`. Correr axe (a11y 27), check:content (render Payload), check:tokens, smoke (60), y confirmar validadores.

TESTS LISTOS PARA PEGAR (esqueleto; ajustá selectores a tu admin/versión)
`e2e/helpers.ts` (agregá si no existe un login admin):
  export async function loginAdmin(page) {
    await page.goto('/admin')
    await page.fill('#field-email', process.env.PAYLOAD_ADMIN_EMAIL!)
    await page.fill('#field-password', process.env.PAYLOAD_ADMIN_PASSWORD!)
    await page.click('button[type="submit"]')
    await page.waitForURL('**/admin**')
  }
`e2e/cms.spec.ts`:
  test('editar hero.headline se refleja en el sitio', async ({ page }) => {
    await loginAdmin(page)
    await page.goto('/admin/globals/hero')
    const nuevo = 'QA HEADLINE ' + Date.now()
    const original = await page.inputValue('#field-headline')
    await page.fill('#field-headline', nuevo)
    await page.click('button:has-text("Publicar"), button:has-text("Guardar")')
    await page.goto('/'); await expect(page.locator('h1')).toContainText(nuevo)
    // revertir
    await page.goto('/admin/globals/hero'); await page.fill('#field-headline', original)
    await page.click('button:has-text("Publicar"), button:has-text("Guardar")')
  })
`e2e/leads-admin.spec.ts`:
  test('ContactForm crea lead visible en admin', async ({ page }) => {
    await page.goto('/'); /* completar y enviar ContactForm con datos válidos */
    await expect(page).toHaveURL(/\/gracias/)
    await loginAdmin(page); await page.goto('/admin/collections/leads')
    await expect(page.locator('table')).toContainText('contacto')
  })
  test('export CSV descarga filas', async ({ page }) => {
    await loginAdmin(page); await page.goto('/admin/collections/leads')
    const [ download ] = await Promise.all([ page.waitForEvent('download'), page.click('text=Exportar CSV') ])
    expect(download.suggestedFilename()).toMatch(/\.csv$/)
  })
Agregá `"test:e2e:cms": "playwright test e2e/cms.spec.ts e2e/leads-admin.spec.ts"` a package.json.

INSTRUCCIONES
1. Implementá loginAdmin y los 3 E2E (ajustá selectores reales del admin de tu versión). 2. Agregá el script. 3. Corré, en orden, contra `next dev` (o build local): `test:e2e:cms`, `test:a11y`, `check:content` (render Payload), `check:tokens`, `test:e2e:smoke`. 4. Corré los validadores: grep de `fetch('/api')` en RSC (debe ser 0), getPayload presente, Server Actions para mutación, sin `NEXT_PUBLIC_` en secretos, `'use client'` solo en hojas. 5. Si algo está rojo, arreglá el producto (no el test). 6. `CLAUDE.md`. 7. Commit.

QUÉ NO HACER
- No aflojes asserts ni skipees tests para pasar. No toques UI para "arreglar" un screenshot (investigá la causa). No `fetch('/api')`.
- No `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN (100% mecánico)
- `test:e2e:cms` verde (login→editar→publicar→reflejar→revertir; leads en admin; CSV descarga).
- `test:a11y` 27 verde; `check:content` verde contra render Payload; `check:tokens` OK; `test:e2e:smoke` 60 verde.
- Validadores: grep cero `fetch('/api')` en RSC; getPayload local; Server Actions; secretos sin `NEXT_PUBLIC_`. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- login E2E falla → selectores del admin distintos → inspeccioná los `#field-*` reales de tu versión.
- reflejo no aparece → falta revalidatePath (Prompt 13) → revisá el hook.
- flake de carga → subí `retries` local solo para estos specs; el flaky se reporta, no se oculta.
- CSV no descarga → el botón no dispara download → revisá el componente (Prompt 14).
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
Toda la batería verde (cms+a11y+content+tokens+smoke+validadores); `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 036: 036-qa-gate-cms`. Reporte honesto con los números.
