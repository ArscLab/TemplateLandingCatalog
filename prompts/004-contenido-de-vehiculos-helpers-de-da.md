Prompt 04/21 — Contenido de vehículos + helpers de datos  [CAPACIDAD: BÁSICO]

CONTEXTO
- Existen los content estáticos (03). Falta el modelo clave CNT-04 vehiculos y los helpers de consulta que consumirán las páginas.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: ninguna de UI.

PRECONDICIÓN
- typecheck 0, dev levanta.

OBJETIVO
- Crear src/content/vehiculos.ts (type Vehiculo + 12 unidades) y src/lib/vehiculos.ts (helpers). Definir el shape de CNT-12 leads (tipo + zod) para reuso en prompt 15. Cubre CNT-04, shape CNT-12, TXT-094/096/097.

PAYLOAD — type Vehiculo (EXACTO):
  id:string; slug:string; marca:string (∈ marcas.id); modelo:string; anio:number(1990-2026);
  precio:number(>0); kilometraje:number(≥0); transmision:'manual'|'automatica';
  estado:'disponible'|'reservado'|'vendido'; combustible:'nafta'|'diesel'|'hibrido'|'electrico';
  descripcion:string; galeria:{seed:string;carroceria:string;color:string;alt:string}[] (≥1);
  destacado:boolean; fechaPublicado:string(ISO).
  carroceria ∈ {sedan,suv,hatchback,pickup,coupe}. color = hex de pintura (ej "#1F6FEB","#C0C5CC","#B02B2B","#0B0D10","#E8EAED","#2E7D32").
  descripcion patrón TXT-096: "{modelo} {año} en excelente estado, verificado por Vértice Automotores. Único dueño, mantenimiento al día." (podés variar levemente por unidad manteniendo tono; registrá en CLAUDE.md que las descripciones siguen el patrón TXT-096).
  alt patrón TXT-094: "Foto de {modelo} {año}".

DATASET — 12 vehículos (mezcla de marcas/estados; 7 destacados). Slug kebab, id "v-0NN":
  v-001 toyota "Corolla XEI" 2021 automatica disponible nafta 289000 42000 destacado:true slug:"toyota-corolla-2021" carroceria:sedan
  v-002 volkswagen "Golf Highline" 2020 automatica disponible nafta 315000 55000 destacado:true slug:"volkswagen-golf-2020" carroceria:hatchback
  v-003 chevrolet "Onix Premier" 2022 manual disponible nafta 245000 28000 destacado:true slug:"chevrolet-onix-2022" carroceria:hatchback
  v-004 ford "Ranger XLT" 2019 automatica reservado diesel 520000 78000 destacado:true slug:"ford-ranger-2019" carroceria:pickup
  v-005 honda "Civic EXL" 2021 automatica disponible nafta 335000 39000 destacado:true slug:"honda-civic-2021" carroceria:sedan
  v-006 nissan "Kicks Advance" 2022 automatica disponible nafta 298000 31000 destacado:true slug:"nissan-kicks-2022" carroceria:suv
  v-007 renault "Duster Intens" 2020 manual disponible nafta 265000 61000 destacado:true slug:"renault-duster-2020" carroceria:suv
  v-008 hyundai "Tucson Limited" 2021 automatica vendido diesel 410000 47000 destacado:false slug:"hyundai-tucson-2021" carroceria:suv
  v-009 toyota "Hilux SRV" 2018 manual disponible diesel 545000 92000 destacado:false slug:"toyota-hilux-2018" carroceria:pickup
  v-010 volkswagen "Vento Comfortline" 2019 automatica vendido nafta 275000 68000 destacado:false slug:"volkswagen-vento-2019" carroceria:sedan
  v-011 ford "Focus SE" 2018 manual reservado nafta 230000 85000 destacado:false slug:"ford-focus-2018" carroceria:hatchback
  v-012 chevrolet "Cruze LT" 2020 automatica disponible nafta 295000 54000 destacado:false slug:"chevrolet-cruze-2020" carroceria:sedan
  Cada uno: galeria de 3 items con distinta `seed` (ej "{slug}-1/2/3") y `color` variado; alt="Foto de {modelo} {anio}"; fechaPublicado ISO entre "2026-04-01" y "2026-06-15".
  Verificá: al menos 6 estado "disponible", ≥1 "reservado", ≥1 "vendido". 7 con destacado:true (v-001..v-007).

PLAN DE ARCHIVOS
- src/content/vehiculos.ts — type Vehiculo, const vehiculos:Vehiculo[] (12).
- src/content/leads.ts — type Lead (CNT-12 shape: form_type:'contacto'|'tasacion'; nombre; telefono; email?; mensaje?; vehiculoInteres?; marcaAuto?; modeloAuto?; anioAuto?; kmAuto?; privacidad:boolean; createdAt:string; userAgent?). Export también los zod schemas leadContactoSchema y leadTasacionSchema (se usan en prompt 15). Importá zod.
- src/lib/vehiculos.ts — helpers:
    getAllVehiculos(): Vehiculo[]
    getVehiculoBySlug(slug:string): Vehiculo | undefined
    getDestacados(): Vehiculo[]  (destacado:true)
    getRelacionados(v:Vehiculo, n=3): Vehiculo[]  (misma marca o rango precio ±15%, excluye v, hasta n)
    filterVehiculos(params:{marca?:string[];estado?:string[];transmision?:string[];precioMin?:number;precioMax?:number;anioMin?:number;anioMax?:number;orden?:string}): Vehiculo[]
    getAllSlugs(): string[]  (para generateStaticParams/sitemap)
- src/lib/format.ts — formatPrecio(n):"$289,000" (Intl.NumberFormat es-MX sin decimales, símbolo $); formatKm(n):"42,000 km".

INSTRUCCIONES
1. Creá vehiculos.ts con las 12 unidades EXACTAS del payload.
2. Creá leads.ts con el tipo + los dos zod schemas (contacto: nombre 2-60, telefono 7-20 regex /^[\d\s+]+$/, email opcional email, mensaje 5-600, privacidad literal true, website honeypot vacío; tasacion: nombre, telefono, marcaAuto 2-40, modeloAuto 1-60, anioAuto 1990-2026, kmAuto 0-1000000, privacidad true, honeypot).
3. Creá lib/vehiculos.ts y lib/format.ts.
4. `npm run typecheck` 0. Escribí una prueba rápida temporal (o console en un route dev) para confirmar getVehiculoBySlug("toyota-corolla-2021") y getRelacionados devuelven lo esperado; removela luego.

QUÉ NO HACER
- Lista blanca: src/content/vehiculos.ts, src/content/leads.ts, src/lib/vehiculos.ts, src/lib/format.ts, (actualizar) src/content/index.ts.
- PROHIBIDO: crear componentes, tocar (payload)/collections, instalar Payload, inventar campos fuera del shape, imágenes reales (son renders procedurales en F1).

CRITERIO DE ACEPTACIÓN
- typecheck 0. 12 vehículos; filterVehiculos y getRelacionados devuelven resultados correctos (verificado).
- CLAUDE.md §3 (modelo vehiculos + helpers), §4 (nota patrón descripción TXT-096, alt TXT-094), §8. Commit: `git commit -m "Step 004: content-vehiculos-helpers"`.

RUNBOOK
- marca no coincide con marcas.id → validá que cada vehiculo.marca ∈ {toyota,volkswagen,chevrolet,ford,honda,nissan,renault,hyundai}.
- zod no instalado → estaba en prompt 01; si falta, PENDIENTE CRÍTICO.
- Intl formato con espacios raros → forzá locale "es-MX" y currency style o manual con separador de miles ",".
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- typecheck 0; helpers verificados; conteos (12 vehículos, 7 destacados, estados mezclados). CLAUDE.md actualizado. Commit exacto. Reporte honesto.
