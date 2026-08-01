import { test, expect } from "@playwright/test";
import { checkA11y, setTheme, shot, BREAKPOINTS, soloCapturaChromium } from "./helpers";

/**
 * QA GATE del esqueleto navegable (paso 11). No agrega features: verifica que
 * el esqueleto (shell + home + catálogo + detalle + auxiliares) está sólido
 * antes de empezar el skin. Tres ejes:
 *
 *  1. Paridad responsive (@smoke): cero scroll horizontal en los 5 anchos
 *     canónicos del LDD para /, /vehiculos y una ficha de detalle.
 *  2. Accesibilidad (@a11y): axe en ambos temas sobre /vehiculos y detalle, y
 *     sobre la home con el menú mobile abierto (foco atrapado en el diálogo).
 *  3. Evidencia visual: screenshots full-page de /vehiculos y detalle en los
 *     3 breakpoints × 2 temas, para revisión contra los wireframes.
 */

const DETALLE = "/vehiculos/toyota-corolla-2021";

// Los 5 anchos del criterio de aceptación (incluye los extremos 320 y 1920,
// fuera de los 3 breakpoints con los que se toman screenshots).
const ANCHOS_PARIDAD = [320, 390, 768, 1440, 1920] as const;

const RUTAS_PARIDAD: { nombre: string; path: string }[] = [
  { nombre: "home", path: "/" },
  { nombre: "vehiculos", path: "/vehiculos" },
  { nombre: "detalle", path: DETALLE },
];

for (const ruta of RUTAS_PARIDAD) {
  test(`@smoke paridad responsive sin scroll horizontal — ${ruta.nombre}`, async ({
    page,
  }) => {
    test.slow(); // 5 goto() por ruta bajo 3 workers en paralelo (mismo motivo que los screenshots)
    for (const w of ANCHOS_PARIDAD) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(ruta.path, { waitUntil: "load" });

      const overflow = await page.evaluate(() => {
        const el = document.documentElement;
        return {
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
        };
      });

      expect(
        overflow.scrollWidth,
        `${ruta.path} @ ${w}px tiene scroll horizontal (scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth})`,
      ).toBeLessThanOrEqual(overflow.clientWidth);
    }
  });
}

const TEMAS = ["dark", "light"] as const;

for (const tema of TEMAS) {
  test(`@a11y catálogo sin violaciones serias — tema ${tema}`, async ({ page }) => {
    await page.goto("/vehiculos", { waitUntil: "load" });
    await setTheme(page, tema);
    await checkA11y(page);
  });

  test(`@a11y detalle sin violaciones serias — tema ${tema}`, async ({ page }) => {
    await page.goto(DETALLE, { waitUntil: "load" });
    await setTheme(page, tema);
    await checkA11y(page);
  });

  test(`@a11y home con menú mobile abierto — tema ${tema}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "load" });
    await setTheme(page, tema);

    await page.getByRole("button", { name: "Abrir menú" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    await checkA11y(page);
  });
}

test("@smoke screenshots de /vehiculos y detalle en 3 breakpoints × 2 temas", async ({
  page,
}) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  test.slow(); // pesado (reload × bp × tema + capturas); margen de timeout bajo paralelismo
  for (const tema of TEMAS) {
    await page.goto("/vehiculos", { waitUntil: "load" });
    await setTheme(page, tema);
    for (const bp of BREAKPOINTS) {
      await shot(page, "vehiculos", bp.name, tema);
    }

    await page.goto(DETALLE, { waitUntil: "load" });
    await setTheme(page, tema);
    for (const bp of BREAKPOINTS) {
      await shot(page, "detalle", bp.name, tema);
    }
  }
});
