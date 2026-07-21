/* Hash determinístico compartido por los generadores de assets (AST-05/07/08).
   Mismo seed → mismo entero siempre: garantiza renders reproducibles sin estado. */
export function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h;
}

/* Iniciales (máx 2) derivadas de un nombre visible. "Diego M." → "DM". */
export function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
