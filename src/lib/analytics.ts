/* LIB — trackEvent: wrapper de analítica sin script externo.
   Si no hay `ANALYTICS_ID` en el entorno (caso por defecto de la Fase 1), es un
   no-op total: no carga nada, no expone secretos ni prefijos NEXT_PUBLIC_.
   Cuando exista un ID (Fase 2), empuja el evento al `dataLayer` global si el
   proveedor lo definió. Nunca lanza: la telemetría jamás rompe la UI. */

export type EventPayload = Record<string, unknown>;

export function trackEvent(name: string, payload: EventPayload = {}): void {
  // `process.env.ANALYTICS_ID` no lleva prefijo NEXT_PUBLIC_, así que en el
  // bundle de cliente resuelve a `undefined` → no-op. Es intencional: la
  // telemetría se activa recién en Fase 2 desde el servidor.
  if (!process.env.ANALYTICS_ID) return;

  if (typeof window === "undefined") return;

  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event: name, ...payload });
}
