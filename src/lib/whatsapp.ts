/* LIB — buildWhatsappUrl: arma un enlace wa.me con mensaje prellenado.
   El texto base vive en `src/content` (TXT-097) con placeholders `{modelo}` y
   `{id}`. Para una consulta genérica (nav/footer) se llama sin datos: los
   placeholders y el fragmento "(ID …)" se limpian para no dejar huecos. */

export type WhatsappArgs = {
  numero: string;
  mensajeBase: string;
  modelo?: string;
  id?: string;
};

export function buildWhatsappUrl({ numero, mensajeBase, modelo, id }: WhatsappArgs): string {
  const texto = mensajeBase
    .replace(/\{modelo\}/g, modelo ?? "")
    .replace(/\{id\}/g, id ?? "")
    // Si no se pasó `id`, borra el paréntesis "(ID )" que queda vacío.
    .replace(/\(\s*ID\s*\)/g, "")
    // Colapsa espacios sobrantes tras las sustituciones.
    .replace(/\s{2,}/g, " ")
    .trim();

  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
