Prompt 03/21 — Contenido estático: globals y colecciones (CNT excepto vehículos)  [CAPACIDAD: BÁSICO]

CONTEXTO
- Existen tokens/fuente (02). No hay contenido tipado aún. Este paso COMPILA el LDD a src/content/*.ts (tipo + dato). Cero componentes.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: ninguna de UI (es data). Registrá SKILL FALTANTE si alguna declarada falta.

PRECONDICIÓN
- `npm run typecheck` en cero, dev levanta. Corregí regresiones primero.

OBJETIVO
- Crear src/content para CNT-01 site, CNT-02 nav, CNT-03 hero, CNT-05 marcas, CNT-06 stats, CNT-07 steps, CNT-08 features, CNT-09 testimonials, CNT-10 faq, CNT-11 announcement, CNT-13 legal. Cada archivo exporta `type` + `const`. Todos los TXT verbatim. (CNT-04 vehiculos y CNT-12 leads van en prompt 04/15.)

PAYLOAD (valores EXACTOS — copiá verbatim, cada string con su comentario // TXT-xxx)

CNT-01 site (src/content/site.ts) — export type Site, export const site:
  nombre:"Vértice Automotores"
  claim:"La agencia de autos usados en la que puedes confiar." // TXT-101
  whatsappNumero:"5215555555555"
  whatsappMensajeBase:"Hola, me interesa el {modelo} (ID {id}) que vi en su catálogo. ¿Sigue disponible?" // TXT-097
  email:"hola@verticeautomotores.com"
  telefono:"+52 55 5555 5555"
  direccion:"Av. Reforma 1234, Ciudad de México" // TXT-102
  horarios:"Lun a Vie 9–19 · Sáb 9–14" // TXT-103
  redes: [] (tipo {nombre:string;url:string}[])

CNT-02 nav (src/content/nav.ts):
  items: [
   {label:"Inicio",href:"/"} // TXT-130
   {label:"Catálogo",href:"/vehiculos"} // TXT-131
   {label:"Cómo funciona",href:"/#como-funciona"} // TXT-132
   {label:"Vende tu auto",href:"/#tasacion"} // TXT-133
   {label:"Contacto",href:"/#contacto"} // TXT-134
  ]
  legales: [
   {label:"Política de privacidad",href:"/privacidad"} // TXT-135
   {label:"Términos y condiciones",href:"/terminos"} // TXT-136
  ]
  ctaWhatsapp:"Consultar" // TXT-007

CNT-03 hero (src/content/hero.ts):
  badge:"Stock actualizado a diario" // TXT-001
  headline:"Encuentra tu próximo auto con total confianza" // TXT-002
  subheadline:"Autos usados seleccionados y verificados. Filtra, compara y consulta por WhatsApp en un toque." // TXT-003
  ctaPrimario:"Ver catálogo" // TXT-004
  ctaSecundario:"Cómo funciona" // TXT-005
  vehiculoDestacadoSlug:"toyota-corolla-2021"

CNT-05 marcas (src/content/marcas.ts) — type Marca {id,nombre,logoSeed}; const marcas: 8 items:
  {id:"toyota",nombre:"Toyota",logoSeed:"toyota"}
  {id:"volkswagen",nombre:"Volkswagen",logoSeed:"volkswagen"}
  {id:"chevrolet",nombre:"Chevrolet",logoSeed:"chevrolet"}
  {id:"ford",nombre:"Ford",logoSeed:"ford"}
  {id:"honda",nombre:"Honda",logoSeed:"honda"}
  {id:"nissan",nombre:"Nissan",logoSeed:"nissan"}
  {id:"renault",nombre:"Renault",logoSeed:"renault"}
  {id:"hyundai",nombre:"Hyundai",logoSeed:"hyundai"}

CNT-06 stats (src/content/stats.ts) — items {valor:number;sufijo:string;etiqueta:string}[]:
  {valor:300,sufijo:"+",etiqueta:"autos vendidos"}   // TXT-010
  {valor:12,sufijo:"",etiqueta:"años en el mercado"}  // TXT-011
  {valor:100,sufijo:"%",etiqueta:"unidades verificadas"} // TXT-012
  {valor:4.9,sufijo:"",etiqueta:"calificación de clientes"} // TXT-013

CNT-07 steps (src/content/steps.ts) — titulo + items {numero,icono,titulo,texto}[]:
  titulo:"Comprar tu auto es simple" // TXT-030
  1 {numero:1,icono:"Search",titulo:"Busca y filtra", // TXT-031
      texto:"Encuentra el auto ideal por marca, año, precio y kilometraje."} // TXT-032
  2 {numero:2,icono:"ClipboardCheck",titulo:"Revisa la ficha", // TXT-033
      texto:"Fotos grandes, datos completos y estado real de cada unidad."} // TXT-034
  3 {numero:3,icono:"MessageCircle",titulo:"Consulta por WhatsApp", // TXT-035
      texto:"Un toque y hablas con un asesor sobre ese auto exacto."} // TXT-036

CNT-08 features (src/content/features.ts) — type Feature {id,icono,titulo,texto}; 4 items:
  {id:"f-01",icono:"RefreshCw",titulo:"Stock siempre real", // TXT-041
    texto:"Cada auto muestra si está disponible, reservado o vendido. Sin pérdidas de tiempo."} // TXT-042
  {id:"f-02",icono:"Eye",titulo:"Datos transparentes", // TXT-043
    texto:"Kilometraje, año y transmisión reales en cada ficha. Lo que ves es lo que hay."} // TXT-044
  {id:"f-03",icono:"MessageCircle",titulo:"Atención directa", // TXT-045
    texto:"Hablas con un asesor por WhatsApp, no con un call center."} // TXT-046
  {id:"f-04",icono:"ShieldCheck",titulo:"Unidades verificadas", // TXT-047
    texto:"Revisamos mecánica y documentación antes de publicar cada auto."} // TXT-048
  (Título de sección SEC-05 "Por qué elegir Vértice" // TXT-040 va como const featuresTitulo o en el bloque; guardalo en features.ts export const featuresTitulo.)

CNT-09 testimonials (src/content/testimonials.ts) — {id,nombre,ubicacion,texto,avatarSeed,rating}; 3:
  {id:"t-01",nombre:"Diego M.",ubicacion:"CDMX",avatarSeed:"diego-m",rating:5, // TXT-050
    texto:"Consulté un Corolla por WhatsApp y en minutos ya tenía cita. Todo tal cual las fotos."} // TXT-051
  {id:"t-02",nombre:"Sofía R.",ubicacion:"Guadalajara",avatarSeed:"sofia-r",rating:5, // TXT-052
    texto:"Me encantó ver el estado real de cada auto. Fui al lote sabiendo exactamente qué ver."} // TXT-053
  {id:"t-03",nombre:"Carlos T.",ubicacion:"Monterrey",avatarSeed:"carlos-t",rating:5, // TXT-054
    texto:"Transparentes con el kilometraje y muy rápidos para responder. Compré con confianza."} // TXT-055

CNT-10 faq (src/content/faq.ts) — {id,pregunta,respuesta}; 5:
  q-01: "¿Los precios son negociables?" / "Sí, cada consulta se atiende de forma personal por WhatsApp. Escríbenos por el auto que te interesa." // TXT-060/061
  q-02: "¿Aceptan mi auto como parte de pago?" / "Sí, tomamos tu auto a cuenta. Usa \"Vende tu auto\" y te enviamos una estimación." // TXT-062/063
  q-03: "¿Ofrecen financiación?" / "Trabajamos con distintas opciones de financiación. Consúltanos por el vehículo y te asesoramos." // TXT-064/065
  q-04: "¿El kilometraje es real?" / "Sí. Verificamos cada unidad y publicamos el kilometraje real, sin excepciones." // TXT-066/067
  q-05: "¿Puedo ver el auto antes de comprar?" / "Claro. Agenda una visita por WhatsApp o el formulario y te esperamos en el lote." // TXT-068/069
  (Título de sección SEC-07: export const faqTitulo. El LDD no da TXT propio de título FAQ; usá "Preguntas frecuentes" como título estructural — REGISTRALO en CLAUDE.md §6 como texto de UI no proveniente del guion, para revisión humana.)

CNT-11 announcement (src/content/announcement.ts): {activo:true, texto:"Stock actualizado a diario"} // TXT-001

CNT-13 legal (src/content/legal.ts) — {privacidad:{titulo,actualizado,cuerpo:string[]}, terminos:{...}}:
  privacidad.titulo:"Política de Privacidad" // TXT-150
  privacidad.actualizado:"2026-06-01"
  privacidad.cuerpo:["<TXT-151 completo como un párrafo o dividido en oraciones>"]  // TXT-151 (pegá el texto verbatim del LDD §11)
  terminos.titulo:"Términos y Condiciones" // TXT-152
  terminos.actualizado:"2026-06-01"
  terminos.cuerpo:["<TXT-153 completo verbatim>"] // TXT-153

INSTRUCCIONES
1. Creá los 11 archivos con `export type X = {...}` y `export const x: X` (o `as const satisfies`). Tipos = contrato CMS-Ready: modelan la colección/global de Payload 1:1.
2. Pegá cada string EXACTO del payload (acentos, guiones largos "–", comillas). Comentario // TXT-xxx en cada valor.
3. Para TXT-151 y TXT-153, copiá el párrafo íntegro del LDD §11 (no lo resumas).
4. Creá src/content/index.ts que re-exporte todo (barrel) para imports limpios.
5. `npm run typecheck` en cero.

QUÉ NO HACER
- Lista blanca: src/content/{site,nav,hero,marcas,stats,steps,features,testimonials,faq,announcement,legal,index}.ts.
- PROHIBIDO: crear vehiculos.ts (prompt 04), inventar textos, cambiar copys, usar lorem, tocar (payload)/collections, hardcodear textos en componentes (todavía no hay componentes).

CRITERIO DE ACEPTACIÓN
- 11 archivos + index.ts creados; typecheck 0.
- Cada TXT del payload presente verbatim (grep de una frase clave por archivo).
- CLAUDE.md §3 (content globales listos), §6 (nota faqTitulo/textos de UI no-guion), §8. Commit: `git commit -m "Step 003: content-estatico"`.

RUNBOOK
- Error de tipo por enum → usá union de literales exacta ('manual'|'automatica' etc. aparecen en CNT-04, aquí solo aplica en su caso).
- Comillas dentro de strings (TXT-063 tiene comillas escapadas) → escapá con \" o usá comillas simples externas.
- ANTI-THRASHING: máx 3 intentos; luego PENDIENTE CRÍTICO y stop.

AUTOVALIDACIÓN Y CIERRE
- typecheck 0; grep de una frase por cada CNT presente. CLAUDE.md actualizado. Commit exacto. Reporte honesto (incluí la nota de faqTitulo para revisión humana).
