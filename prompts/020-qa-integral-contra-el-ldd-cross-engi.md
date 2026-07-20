Prompt 20/21 — QA integral contra el LDD (cross-engine)  [CAPACIDAD: ALTO]

CONTEXTO
- Penúltimo prompt. Verificación integral del LDD completo: suites en Chromium+Firefox+WebKit, DoD §13 punto por punto, paridad responsive (390/768/1440 +320/1920), ambos temas AA, cobertura de todos los IDs.
- Leé CLAUDE.md + ARQUITECTURA.md + el LDD §13 (DoD). Skills: webapp-testing; ui-ux-pro-max validación final.

PRECONDICIÓN
- Gate del producto verde (19).

OBJETIVO
- Correr la suite completa en los 3 engines; recorrer el DoD del §13 como checklist verificado con evidencia; confirmar cobertura de IDs; dejar todo en verde y documentado para el gate humano.

INSTRUCCIONES
1. Habilitá Firefox y WebKit en playwright.config (projects) e instalá: `npx playwright install --with-deps firefox webkit`.
2. Corré `npm run test:e2e` en los 3 engines. Corregí divergencias cross-engine (foco, formatos, backdrop-blur fallback).
3. DoD §13 — verificá con evidencia cada ítem:
   [ ] Todos los TXT renderizados tal cual; cero lorem/TBD (check:content + revisión).
   [ ] FRM-01 y FRM-02 escriben lead válido y redirigen a /gracias (e2e lee jsonl).
   [ ] Ambos temas AA (axe + tablas §4).
   [ ] Responsive con paridad de contenido/conversión en 390/768/1440 (+320/1920), cero scroll horizontal.
   [ ] Filtros de /vehiculos en URL, server-render correcto, compartibles.
   [ ] WhatsApp arma mensaje con {modelo} e {id} y dispara evento.
   [ ] Cero errores de consola; lint y typecheck en cero.
   [ ] Presupuestos Lighthouse (Perf≥90, A11y≥95, BP≥95, SEO≥95).
   [ ] REVISION.md-ready (se cierra en 21).
4. Cobertura de IDs: recorré la matriz (SEC/CMP/CNT/FRM/ANM/AST/TXT) y confirmá que cada uno está implementado y verificado. Registrá en CLAUDE.md §3 una tabla de cobertura final.
5. Paridad responsive: e2e assert cero scroll horizontal en 320/390/768/1440/1920 en /, /vehiculos, detalle; CTA primario visible y contenido crítico presente por breakpoint.
6. Revisión visual: set completo de screenshots (todas las secciones × 3 bp × 2 temas) — abrí y compará contra los wireframes del LDD §3. Una sección que no coincide NO está terminada; corregila.
7. Todo verde.

QUÉ NO HACER
- PROHIBIDO: features nuevas, ocultar fallos cross-engine con skips, tocar (payload)/collections. Solo verificación y correcciones.

CRITERIO DE ACEPTACIÓN
- test:e2e verde en Chromium+Firefox+WebKit; test:a11y/test:lh/tokens/content/lint/typecheck verdes. DoD §13 completo con evidencia. Matriz de IDs 100% cubierta. Paridad responsive en 5 anchos.
- CLAUDE.md §3 (cobertura final), §7 (QA integral), §8. Commit: `git commit -m "Step 020: qa-integral-crossengine"`.

RUNBOOK
- WebKit: backdrop-blur o :has diferencias → fallback (bg sólido) documentado; verificá foco/labels.
- Firefox: formato de número/fecha → forzá locale es-MX en Intl.
- Screenshot no coincide con wireframe → corregí layout/skin.
- ANTI-THRASHING: máx 3 intentos por hallazgo; PENDIENTE CRÍTICO documentado si resiste.

AUTOVALIDACIÓN Y CIERRE
- 3 engines verdes; DoD punto por punto; matriz cubierta; paridad responsive; screenshots revisados vs wireframes. CLAUDE.md actualizado. Commit exacto. Reporte honesto (cualquier PENDIENTE explícito para el revisor).
