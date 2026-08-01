import { test, expect } from "@playwright/test";
import {
  expectNoConsoleErrors,
  setTheme,
  BREAKPOINTS,
  soloCapturaChromium,
  capturaEstable,
} from "./helpers";

/**
 * @smoke — chrome del sitio (paso 08): navbar sticky, footer, toggle de tema
 * persistente y menú mobile accesible. Corre dentro de test:e2e:smoke.
 */

test("@smoke toggle de tema cambia data-theme y persiste tras reload", async ({ page }) => {
  const guard = expectNoConsoleErrors(page);

  // No usamos setTheme(): su addInitScript reescribiría localStorage en cada
  // reload y pisaría lo que persiste el toggle. Partimos del tema por defecto.
  await page.goto("/", { waitUntil: "load" });

  const html = page.locator("html");
  const inicial = await html.getAttribute("data-theme");
  const opuesto = inicial === "dark" ? "light" : "dark";

  await page.getByRole("button", { name: "Cambiar tema" }).first().click();
  await expect(html).toHaveAttribute("data-theme", opuesto);

  // Persistencia: el script anti-FOUC restaura el tema desde localStorage al recargar.
  await page.reload({ waitUntil: "load" });
  await expect(html).toHaveAttribute("data-theme", opuesto);

  guard.assertClean();
});

test("@smoke menú mobile abre y cierra por Esc y por overlay", async ({ page }) => {
  const guard = expectNoConsoleErrors(page);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });

  const abrir = page.getByRole("button", { name: "Abrir menú" });

  // Abre → cierra con Escape (focus trap + Esc los da Radix Dialog).
  await abrir.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Reabre → cierra clickeando el overlay (fuera del panel, esquina superior izq).
  await abrir.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.mouse.click(8, 8);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  guard.assertClean();
});

test("@smoke screenshots de navbar y footer en 3 breakpoints × 2 temas", async ({ page }) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  test.slow(); // pesado (6× reload + capturas); margen de timeout bajo paralelismo
  for (const tema of ["dark", "light"] as const) {
    await page.goto("/", { waitUntil: "load" });
    await setTheme(page, tema);

    for (const bp of BREAKPOINTS) {
      await page.setViewportSize({ width: bp.w, height: bp.h });
      // Estado determinista: reduced-motion (entrada del navbar en su estado
      // final) + settle para que el tema/ícono queden fijados tras hidratar.
      await capturaEstable(page);

      const header = page.locator("header").first();
      await expect(header).toBeVisible();
      await header.screenshot({ path: `shots/navbar-${bp.name}-${tema}.png` });

      const footer = page.locator("footer").first();
      await footer.scrollIntoViewIfNeeded();
      await footer.screenshot({ path: `shots/footer-${bp.name}-${tema}.png` });
    }
  }
});
