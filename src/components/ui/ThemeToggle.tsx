"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

type Theme = "dark" | "light";

/* CMP-11 — ThemeToggle. Botón-ícono sol/luna que conmuta `data-theme` en <html>,
   persiste en localStorage y notifica `theme_toggle`. NO aplica el tema en un
   efecto tardío: el script anti-FOUC (paso 02) ya fijó `data-theme` antes del
   paint; acá sólo LEEMOS ese valor para sincronizar el ícono, evitando FOUC. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") setTheme(current);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* almacenamiento no disponible: aplicamos en runtime sin persistir */
    }
    trackEvent("theme_toggle", { tema: next });
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      // TXT-137
      aria-label="Cambiar tema"
      aria-pressed={isDark}
      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-foreground transition-colors duration-base hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
    >
      {isDark ? (
        <Sun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
