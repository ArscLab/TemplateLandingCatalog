Prompt 15/21 — Formularios end-to-end + página de gracias (SEC-08, FRM-01/02)  [CAPACIDAD: ALTO]

CONTEXTO
- Secciones de contenido finales (14). Ahora los formularios funcionales por Server Actions hasta data/leads.jsonl + redirect a /gracias. Cubre SEC-08, FRM-01 contacto, FRM-02 tasación, CNT-12 leads, CMP-03 Field (uso), CMP-04 Modal (drawer tasación opcional), TXT-070-089e/107-109.
- Leé CLAUDE.md + ARQUITECTURA.md. graphify para content/leads (zod schemas del prompt 04) y actions. Skills:
  * arquitectura-headless (a11y de formularios, labels, errores asociados).
  * design-engineer-motion (estados idle/enviando/éxito/error; spinner en botón loading).
  * ui-ux-pro-max: `... search.py "formulario contacto validación estados accesible" --domain ux --stack react`.

PRECONDICIÓN
- Suites verdes.

OBJETIVO
- FRM-01 (contacto, en SEC-08) y FRM-02 (tasación, en nav "Vende tu auto"/footer) funcionando end-to-end: validación cliente+servidor (zod), honeypot, append a data/leads.jsonl, evento lead_submit, redirect a /gracias?tipo=. Errores inline sin navegar.

PAYLOAD (TXT verbatim)
FRM-01 campos: nombre (label TXT-073 "Nombre", ph TXT-074 "Tu nombre", req, 2-60, err TXT-080); telefono (TXT-075/076, req, 7-20, err TXT-081); email (TXT-077 "Email (opcional)"/TXT-078, opcional, err TXT-082); mensaje (TXT-079 "Mensaje", req, 5-600, err TXT-083); privacidad (checkbox TXT-085 "Acepto la política de privacidad.", req true, err TXT-083b "Debes aceptar la política de privacidad."); website (honeypot oculto). Botón "Enviar consulta" (TXT-089). Enviando: "Enviando…" (TXT-086). Error banner: "No pudimos enviar tu consulta. Inténtalo de nuevo." (TXT-084).
FRM-02 campos: nombre (073/074), telefono (075/076), marcaAuto (label TXT-087 "Marca de tu auto", ph TXT-088 "Ej: Toyota", req 2-40), modeloAuto (TXT-089a "Modelo"/TXT-089b "Ej: Corolla", req 1-60), anioAuto (TXT-089c "Año", ph "2019", req 1990-2026, err TXT-083c), kmAuto (TXT-089d "Kilometraje", ph "50000", req 0-1000000, err TXT-083d), privacidad (085/083b), honeypot. Botón "Quiero vender mi auto" (TXT-089e).
SEC-08: título "¿Tienes una consulta?" (TXT-070), subtítulo "Déjanos tus datos y te contactamos, o escríbenos directo por WhatsApp." (TXT-071), alternativa "o escríbenos por WhatsApp" (TXT-072). Desktop 2 columnas (texto+WhatsApp / formulario).
/gracias: título "¡Gracias por tu consulta!" (TXT-107), texto "Recibimos tus datos. Un asesor te contactará muy pronto." (TXT-108), CTA "Seguir viendo autos" (TXT-109)→/vehiculos.

PLAN DE ARCHIVOS
- src/lib/actions/leads.ts ('use server') — submitContacto(prevState, formData) y submitTasacion(prevState, formData). Cada una: parseá con el zod schema (del prompt 04), si honeypot 'website' no vacío → retorná éxito silencioso sin escribir (anti-bot), si inválido → return {errors}, si válido → construí Lead (form_type, createdAt ISO, userAgent de headers()), appendLead(lead), trackEvent server o flag para cliente, redirect(`/gracias?tipo=contacto|tasacion`). appendLead(lead): asegura dir data/ (mkdir recursivo), append de JSON.stringify(lead)+"\n" a process.env.LEADS_FILE || 'data/leads.jsonl'. Comentario: en F2 appendLead → payload.create({collection:'leads',data}).
- src/components/blocks/ContactForm.tsx ('use client') — usa useActionState(submitContacto). Field (CMP-03) por campo. Estados: idle/enviando(botón loading aria-busy TXT-086)/error(banner TXT-084, conserva valores). honeypot input oculto (aria-hidden, tabIndex -1, autocomplete off). Errores inline por campo (aria-invalid/aria-describedby).
- src/components/blocks/TasacionForm.tsx ('use client') — igual con submitTasacion. Vive en un CMP-04 Modal/drawer accesible abierto desde nav "Vende tu auto" y/o inline en footer (#tasacion). Definí la ubicación (recomendado: sección #tasacion en home + trigger en nav/footer que hace scroll o abre modal). Documentá la decisión en CLAUDE.md §5.
- src/components/ui/Modal.tsx (CMP-04, 'use client') — Radix Dialog reusable (overlay bg-background/70 backdrop-blur, panel bg-popover shadow-lg rounded-lg, entrada spring ANM-05 scale 0.96→1; reduced-motion opacity solo; focus trap, Esc, restaura foco). Sirve para tasación mobile/drawer y filtros (prompt 16).
- blocks/ContactCta.tsx (SEC-08, actualizar) — 2 columnas con texto+WhatsApp + ContactForm; id="contacto".
- (frontend)/gracias/page.tsx (actualizar) — mensaje según ?tipo.
- .env: LEADS_FILE=data/leads.jsonl (ya en .env.example). data/ en .gitignore.

INSTRUCCIONES
1. Confirmá zod schemas en content/leads.ts; si faltan, agregalos.
2. leads.ts Server Actions + appendLead (mkdir + append). userAgent vía headers().
3. Modal.tsx (CMP-04) reusable.
4. ContactForm y TasacionForm client con useActionState; estados completos; honeypot; errores accesibles.
5. Ubicá tasación (#tasacion + trigger nav/footer). Actualizá SEC-08.
6. gracias por tipo.
7. Ampliá e2e (@smoke para el happy path):
   - Contacto válido: completa campos, submit → aparece línea en data/leads.jsonl con form_type:"contacto" y redirige a /gracias (verificar TXT-107). Leer el archivo y assert JSON.
   - Contacto inválido (nombre vacío): muestra errores inline, NO navega.
   - Honeypot lleno: no escribe línea, no error visible.
   - Tasación válida: escribe form_type:"tasacion", redirige.
   - Screenshots del form idle/error en 3 bp × 2 temas.
   Limpiá data/leads.jsonl entre tests (o usá LEADS_FILE temporal en la config de test).
8. Suites verdes.

QUÉ NO HACER
- Lista blanca: lib/actions/leads.ts, blocks/ContactForm.tsx, blocks/TasacionForm.tsx, ui/Modal.tsx, blocks/ContactCta.tsx, gracias/page.tsx, content/leads.ts (si falta schema), e2e updates.
- PROHIBIDO: enviar leads a un endpoint externo/api interno (es Server Action + archivo), NEXT_PUBLIC_ en nada sensible, hex en className, tocar (payload)/collections, instalar Payload.

CRITERIO DE ACEPTACIÓN
- Contacto y tasación válidos escriben línea correcta en data/leads.jsonl y redirigen a /gracias; inválidos muestran errores inline sin navegar; honeypot silencioso.
- e2e (incluye lectura del jsonl) verde; a11y/tokens/content/lint/typecheck verdes; screenshots.
- CLAUDE.md §3 (forms+actions), §5 (ubicación tasación), §8. Commit: `git commit -m "Step 015: formularios-leads-gracias"`.

RUNBOOK
- redirect() lanza en Server Action → es normal (throw de NEXT_REDIRECT); no lo captures en try/catch que lo trague.
- useActionState no actualiza → firma (prevState, formData) y estado inicial correcto; el form usa action={formAction}.
- data/ no existe → appendLead debe mkdir recursivo antes de append.
- Test lee jsonl viejo → configurá LEADS_FILE a un temp por test y borralo en afterEach.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Forms probados hasta data/leads.jsonl (ambos tipos) + redirect; errores inline; honeypot. Checklist visual 3 bp × 2 temas. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
