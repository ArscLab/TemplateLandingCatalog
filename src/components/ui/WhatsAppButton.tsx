"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { detalleCtaVendido, detalleCtaWhatsapp, type Vehiculo } from "@/content/vehiculos";
import { site } from "@/content/site";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";

/* CMP-17 — WhatsAppButton. Arma el enlace wa.me con el mensaje base (TXT-097)
   sustituyendo {modelo} y {id}, y dispara `whatsapp_vehiculo_click` con el
   origen (inline|flotante). Renderiza dos variantes coordinadas:
   - inline: el CTA principal dentro de la ficha (SEC-11).
   - flotante: un botón fixed (z-flotante) que aparece cuando el inline SALE del
     viewport (IntersectionObserver), con pulso ANM-07 (scale loop suave); bajo
     prefers-reduced-motion no pulsa.
   Vendido → el texto cambia a TXT-099 pero SIGUE enlazando a WhatsApp con el
   contexto del vehículo. Además, al montar dispara `vehiculo_view`. */
export function WhatsAppButton({ vehiculo }: { vehiculo: Vehiculo }) {
  const inlineRef = useRef<HTMLAnchorElement>(null);
  const [showFloating, setShowFloating] = useState(false);
  const reduced = useReducedMotion() ?? false;
  // Bajo reduced-motion el flotante aparece sin desplazarse (sólo fade), además
  // de no pulsar (ver anillo `motion-safe:animate-ping` más abajo).
  const enterY = reduced ? 0 : 16;

  const vendido = vehiculo.estado === "vendido";
  const label = vendido ? detalleCtaVendido : detalleCtaWhatsapp;
  const url = buildWhatsappUrl({
    numero: site.whatsappNumero,
    mensajeBase: site.whatsappMensajeBase,
    modelo: vehiculo.modelo,
    id: vehiculo.id,
  });
  const ariaLabel = `${label} — ${vehiculo.modelo} ${vehiculo.anio}`;

  // vehiculo_view al entrar al detalle (mount del leaf cliente siempre presente).
  useEffect(() => {
    trackEvent("vehiculo_view", { vehiculoId: vehiculo.id, modelo: vehiculo.modelo });
  }, [vehiculo.id, vehiculo.modelo]);

  // El flotante aparece cuando el inline deja de estar en viewport.
  useEffect(() => {
    const el = inlineRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setShowFloating(!(entry?.isIntersecting ?? true)),
      { threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  function handleClick(origen: "inline" | "flotante") {
    trackEvent("whatsapp_vehiculo_click", {
      vehiculoId: vehiculo.id,
      modelo: vehiculo.modelo,
      origen,
    });
  }

  return (
    <>
      <Button asChild size="lg" className="w-full sm:w-fit">
        <a
          ref={inlineRef}
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={ariaLabel}
          onClick={() => handleClick("inline")}
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          {label}
        </a>
      </Button>

      <AnimatePresence>
        {showFloating && (
          <motion.div
            initial={{ opacity: 0, y: enterY }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: enterY }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-flotante"
          >
            <div className="relative">
              {/* Pulso ANM-07 por CSS (compositor, sin RAF de JS): un anillo
                  detrás que hace ping. `motion-reduce:animate-none` lo apaga bajo
                  prefers-reduced-motion. */}
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-primary/40 motion-safe:animate-ping motion-reduce:animate-none"
              />
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={ariaLabel}
                onClick={() => handleClick("flotante")}
                className="relative inline-flex h-14 items-center gap-2 rounded-full bg-primary px-5 text-base font-medium text-primary-foreground shadow-lg transition-colors duration-base hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span className="hidden sm:inline">{label}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
