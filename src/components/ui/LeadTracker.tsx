"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import type { Lead } from "@/content/leads";

/* Dispara `lead_submit` al montar /gracias tras un envío válido. `trackEvent`
   sólo empuja a `window.dataLayer` (LIB — src/lib/analytics.ts), por eso el
   evento no puede dispararse desde la Server Action (sin `window`): este leaf
   client, montado por la RSC /gracias, es el punto correcto — mismo patrón que
   `vehiculo_view` en WhatsAppButton. */
export function LeadTracker({ formType }: { formType: Lead["form_type"] }) {
  useEffect(() => {
    trackEvent("lead_submit", { form_type: formType });
  }, [formType]);

  return null;
}
