/**
 * check-content.ts — Espejo local del validador de contenido del orquestador.
 *
 * Verifica que cada string del LDD (`data/strings.json`, copia verbatim del
 * Apéndice machine-readable) exista en algún archivo de `src/content/`, leídos
 * como texto. El contrato CMS-Ready (ARQUITECTURA.md) exige que todo texto
 * visible viva en `src/content` con su ID `TXT-xx`.
 *
 * Matching tolerante:
 *   - Normaliza mayúsculas, comillas (rectas/tipográficas) y espacios.
 *   - Los strings con placeholders `{...}` se parten en fragmentos literales;
 *     cada fragmento sustancial (≥4 chars) debe estar presente.
 *
 * A esta altura del pipeline (paso 07) muchos strings todavía NO viven en
 * `src/content` porque pertenecen a bloques, páginas, formularios o metadatos
 * que construyen prompts posteriores, o se componen en tiempo de render. Esos
 * IDs se listan en PENDING con su justificación y NO rompen el check. Cualquier
 * string faltante que NO esté en PENDING es un error real y falla (exit 1).
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

type StringEntry = { id: string; texto: string; ubicacion: string };

const ROOT = join(import.meta.dirname, "..");
const CONTENT_DIR = join(ROOT, "src", "content");
const STRINGS_FILE = join(ROOT, "data", "strings.json");

/**
 * IDs cuyo texto AÚN no vive en src/content en el paso 07, con el prompt que
 * lo introducirá. A medida que esos prompts agreguen el contenido, se remueven
 * de aquí y el check los exige. Justificación por rango:
 */
const PENDING: Record<string, string> = {
  // Stats compuestos en render desde {valor}{sufijo} · {etiqueta} (la etiqueta sí vive en stats.ts).
  "TXT-010": "stats compuesto (valor+sufijo+etiqueta) en SEC-02",
  "TXT-011": "stats compuesto (valor+sufijo+etiqueta) en SEC-02",
  "TXT-012": "stats compuesto (valor+sufijo+etiqueta) en SEC-02",
  "TXT-013": "stats compuesto (valor+sufijo+etiqueta) en SEC-02",
  // Títulos/vacíos/CTA de secciones que construyen los bloques (prompts 09/13/14/15/16/17).
  "TXT-020": "SEC-03 catálogo destacado (prompt 09/13)",
  "TXT-021": "SEC-03 catálogo destacado (prompt 09/13)",
  "TXT-022": "SEC-03 estado vacío (prompt 09/13)",
  // QuickSearch del hero (prompt 12).
  "TXT-006": "QuickSearch botón Buscar (prompt 12)",
  "TXT-070": "SEC-08 CTA contacto (prompt 09/15)",
  "TXT-071": "SEC-08 CTA contacto (prompt 09/15)",
  "TXT-072": "SEC-08 alternativa WhatsApp (prompt 09/15)",
  // Formularios FRM-01/FRM-02: placeholders, validaciones, botones (prompt 15).
  // (labels de una sola palabra —Nombre/Teléfono/Modelo/Año/Kilometraje— ya
  //  aparecen como texto en los .ts de src/content como nombres de campo o
  //  valores, así que el método de búsqueda textual del LDD los da por presentes.)
  "TXT-074": "formularios (prompt 15)",
  "TXT-076": "formularios (prompt 15)",
  "TXT-077": "formularios (prompt 15)",
  "TXT-078": "formularios (prompt 15)",
  "TXT-080": "mensajes de validación (prompt 15)",
  "TXT-081": "mensajes de validación (prompt 15)",
  "TXT-082": "mensajes de validación (prompt 15)",
  "TXT-083": "mensajes de validación (prompt 15)",
  "TXT-083b": "mensajes de validación (prompt 15)",
  "TXT-083c": "mensajes de validación (prompt 15)",
  "TXT-083d": "mensajes de validación (prompt 15)",
  "TXT-084": "formularios — banner de error (prompt 15)",
  "TXT-085": "formularios — checkbox privacidad (prompt 15)",
  "TXT-086": "formularios — botón enviando (prompt 15)",
  "TXT-087": "formularios (prompt 15)",
  "TXT-088": "formularios (prompt 15)",
  "TXT-089": "formularios (prompt 15)",
  "TXT-089b": "formularios (prompt 15)",
  "TXT-089e": "formularios (prompt 15)",
  // Catálogo + filtros (prompt 16).
  "TXT-090": "SEC-09 catálogo (prompt 16)",
  "TXT-091": "SEC-09 contador (prompt 16)",
  "TXT-092": "SEC-09 orden (prompt 16)",
  "TXT-093": "SEC-09 estado vacío (prompt 16)",
  "TXT-093b": "FilterSidebar (prompt 16)",
  // Detalle del vehículo: CTA WhatsApp y relacionados (prompt 17).
  // (Kilometraje/Transmisión/Manual y los estados Disponible/Reservado/Vendido
  //  ya aparecen como texto —labels de campo, valores enum— en src/content.)
  "TXT-098": "detalle CTA WhatsApp (prompt 17)",
  "TXT-099": "detalle CTA vendido (prompt 17)",
  "TXT-099b": "SEC-12 relacionados (prompt 17)",
  "TXT-099g": "valor transmisión «Automática» acentuado (prompt 17)",
  // Error boundary y 404 (prompt 10/11).
  "TXT-100": "error boundary (prompt 10/11)",
  "TXT-100b": "error boundary / 404 CTA (prompt 10/11)",
  "TXT-105": "404 (prompt 10/11)",
  "TXT-106": "404 (prompt 10/11)",
  // Footer compuesto: horarios/dirección viven en site.ts; copyright se compone en render.
  "TXT-104": "footer copyright compuesto con {año} en render (prompt 08)",
  // Página de gracias (prompt 15).
  "TXT-107": "página /gracias (prompt 15)",
  "TXT-108": "página /gracias (prompt 15)",
  "TXT-109": "página /gracias (prompt 15)",
  // Metadatos SEO / Open Graph (prompt 18).
  "TXT-110": "metadata home (prompt 18)",
  "TXT-111": "metadata home (prompt 18)",
  "TXT-112": "metadata catálogo (prompt 18)",
  "TXT-113": "metadata catálogo (prompt 18)",
  "TXT-114": "metadata detalle (prompt 18)",
  "TXT-115": "metadata detalle (prompt 18)",
  "TXT-116": "metadata gracias (prompt 18)",
  "TXT-117": "metadata gracias (prompt 18)",
  "TXT-118": "metadata privacidad (prompt 18)",
  "TXT-119": "metadata términos (prompt 18)",
  // TXT-120 «Vértice Automotores» = site.nombre → ya presente.
  "TXT-121": "Open Graph claim (prompt 18)",
  // Shell/nav aria-labels y menú móvil (prompt 08).
  "TXT-137": "ThemeToggle aria-label (prompt 08)",
  "TXT-138": "MobileMenu abrir (prompt 08)",
  "TXT-139": "MobileMenu cerrar (prompt 08)",
  "TXT-140": "Nav aria-label (prompt 08)",
  // Copy de marketplace externo (no es contenido del sitio del cliente).
  "TXT-160": "copy de marketplace — fuera del sitio del cliente",
  "TXT-161": "copy de marketplace — fuera del sitio del cliente",
};

/** Normaliza para comparación: minúsculas, comillas unificadas, espacios colapsados. */
function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/\\/g, "") // quita escapes TS (\" → ") antes de unificar comillas
    .replace(/[‘’“”`'"]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** Lee recursivamente todos los .ts de src/content y devuelve el texto concatenado. */
function readContentBlob(dir: string): string {
  let blob = "";
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) blob += readContentBlob(full);
    else if (entry.name.endsWith(".ts")) blob += "\n" + readFileSync(full, "utf8");
  }
  return blob;
}

/** ¿El texto (partido por placeholders) está presente en el blob normalizado? */
function isPresent(texto: string, normBlob: string): boolean {
  const fragmentos = texto
    .split(/\{[^}]*\}/) // parte por {placeholder}
    .map(norm)
    .filter((f) => f.length >= 4); // ignora fragmentos triviales ("· ", "— ", etc.)

  if (fragmentos.length === 0) {
    // Todo el string era placeholder(s): match por el texto normalizado completo.
    return normBlob.includes(norm(texto));
  }
  return fragmentos.every((f) => normBlob.includes(f));
}

function main() {
  const strings: StringEntry[] = JSON.parse(readFileSync(STRINGS_FILE, "utf8"));
  const normBlob = norm(readContentBlob(CONTENT_DIR));

  const matched: string[] = [];
  const realMissing: StringEntry[] = [];
  const pendingMissing: StringEntry[] = [];
  const stalePending: string[] = [];

  for (const entry of strings) {
    if (isPresent(entry.texto, normBlob)) {
      matched.push(entry.id);
      if (PENDING[entry.id]) stalePending.push(entry.id);
    } else if (PENDING[entry.id]) {
      pendingMissing.push(entry);
    } else {
      realMissing.push(entry);
    }
  }

  console.log(
    `check:content → ${matched.length}/${strings.length} strings presentes en src/content`,
  );

  if (pendingMissing.length > 0) {
    console.log(`\nPendientes justificados (aún no en src/content, ${pendingMissing.length}):`);
    for (const e of pendingMissing) {
      console.log(`  · ${e.id} — ${PENDING[e.id]}`);
    }
  }

  if (stalePending.length > 0) {
    console.log(
      `\n⚠ IDs en PENDING que YA existen en src/content (remover de PENDING): ${stalePending.join(", ")}`,
    );
  }

  if (realMissing.length > 0) {
    console.error(`\n✗ Strings faltantes NO justificados (${realMissing.length}):`);
    for (const e of realMissing) {
      console.error(`  ✗ ${e.id} [${e.ubicacion}] — "${e.texto.slice(0, 70)}…"`);
    }
    console.error(
      "\nAgregá el texto al módulo CNT correspondiente (NO edites strings.json).",
    );
    process.exit(1);
  }

  console.log("\n✓ check:content OK (sin faltantes injustificados).");
}

main();
