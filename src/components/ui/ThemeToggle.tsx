"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light";

/* Toggle temporal de tema (data-theme en <html> + persistencia en localStorage).
   El control definitivo llega en el paso 08; esto sólo verifica la conmutación. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") {
      setTheme(current);
    }
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* almacenamiento no disponible: no persistimos, sólo aplicamos en runtime */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-md border border-border bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors duration-base hover:bg-secondary hover:text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-50"
    >
      Tema actual: {theme} — cambiar
    </button>
  );
}
