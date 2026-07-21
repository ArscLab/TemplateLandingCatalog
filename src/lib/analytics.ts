/* LIB — trackEvent: wrapper de analítica sin script externo.
   Si no hay `ANALYTICS_ID` en el entorno (caso por defecto de la Fase 1), el
   `dataLayer` NUNCA se toca: no carga nada, no expone secretos ni prefijos
   NEXT_PUBLIC_. Cuando exista un ID (Fase 2), empuja el evento al `dataLayer`
   global si el proveedor lo definió. Nunca lanza: la telemetría jamás rompe la UI. */

export type EventPayload = Record<string, unknown>;

export function trackEvent(name: string, payload: EventPayload = {}): void {
  if (typeof window === "undefined") return;

  // Evento interno in-page (CustomEvent, sin red ni script): permite que el
  // e2e "intercepte" trackEvent (paso 018) sin depender de `ANALYTICS_ID`, que
  // por diseño (ver abajo) nunca es verdadero en el bundle de cliente.
  window.dispatchEvent(new CustomEvent("trackEvent", { detail: { name, payload } }));

  // `process.env.ANALYTICS_ID` no lleva prefijo público, así que en el bundle
  // de cliente SIEMPRE resuelve a `undefined` (Next sólo inlinea vars con ese
  // prefijo) → esta rama es no-op hasta que Fase 2 cambie el mecanismo de
  // activación (una var pública de analítica sigue prohibida por
  // check-tokens.sh). Documentado así a propósito, no es código muerto.
  if (!process.env.ANALYTICS_ID) return;

  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event: name, ...payload });
}
