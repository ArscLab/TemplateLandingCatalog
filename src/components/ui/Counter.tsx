"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

type CounterProps = {
  value: number;
  suffix?: string;
  /** Decimales a mostrar (p.ej. 1 para 4.9). Por defecto 0. */
  decimals?: number;
  durationMs?: number;
  className?: string;
};

/* CMP (ANM-10) — Counter. Anima el número 0→valor con requestAnimationFrame la
   primera vez que entra en viewport (una sola vez), con easing easeOutCubic y
   set exacto del valor final al terminar. Bajo prefers-reduced-motion muestra el
   valor final directo, sin animar. El texto animado es aria-hidden y el valor
   final se expone por aria-label para que AT lea siempre el número real. */
export function Counter({
  value,
  suffix = "",
  decimals = 0,
  durationMs = 1200,
  className,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion() ?? false;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      if (t < 1) {
        setDisplay(value * eased);
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(value); // valor final exacto
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, value, durationMs]);

  const format = (n: number) =>
    n.toLocaleString("es-MX", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  return (
    <span ref={ref} className={className}>
      {/* Número que anima: oculto para AT (evitar que lea "0", "1"…). */}
      <span aria-hidden="true">
        {format(display)}
        {suffix}
      </span>
      {/* Valor final expuesto a lectores de pantalla (sin aria-label sobre un
          span genérico, que la regla aria-prohibited-attr no permite). */}
      <span className="sr-only">
        {format(value)}
        {suffix}
      </span>
    </span>
  );
}
