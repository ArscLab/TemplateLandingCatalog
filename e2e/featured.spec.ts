import { test, expect, type Page } from "@playwright/test";
import {
  expectNoConsoleErrors,
  setTheme,
  BREAKPOINTS,
  soloCapturaChromium,
  capturaEstable,
  ocultarHeaderSticky,
} from "./helpers";

/**
 * SEC-02 (TrustBar + contador ANM-10) y SEC-03 (FeaturedCatalog + VehicleCard
 * final CMP-13, stagger ANM-02, lift ANM-03) — paso 13.
 */

function trustbar(page: Page) {
  return page.locator("section").filter({ hasText: "autos vendidos" });
}
function featured(page: Page) {
  return page.locator("section").filter({ hasText: "Autos destacados" });
}

test("@smoke SEC-03 grid con ≥6 cards y datos completos por card", async ({ page }) => {
  const guard = expectNoConsoleErrors(page);
  await page.goto("/", { waitUntil: "load" });

  const cards = featured(page).locator('a[href^="/vehiculos/"]');
  expect(await cards.count()).toBeGreaterThanOrEqual(6);

  // La primera card destacada es el Corolla: estado + modelo/año + km +
  // transmisión + precio, todos presentes.
  const corolla = cards.filter({ hasText: "Corolla XEI 2021" }).first();
  await expect(corolla).toHaveAttribute("aria-label", "Ver Corolla XEI 2021");
  await expect(corolla).toContainText("Disponible"); // badge de estado (texto, no solo color)
  await expect(corolla).toContainText("42,000 km");
  await expect(corolla).toContainText("Automática");
  await expect(corolla).toContainText("$289,000");

  guard.assertClean();
});

test("@smoke click en una card navega al slug correcto", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });

  const corolla = featured(page)
    .locator('a[href^="/vehiculos/"]')
    .filter({ hasText: "Corolla XEI 2021" })
    .first();
  await corolla.scrollIntoViewIfNeeded();
  await corolla.click();

  await page.waitForURL("**/vehiculos/toyota-corolla-2021");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Corolla XEI 2021");
});

test("@smoke card eleva en hover (ANM-03) y foco marca toda la card", async ({ page }) => {
  // El lift va bajo `motion-safe`: verificamos con la preferencia por defecto.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "load" });

  const card = featured(page).locator('a[href^="/vehiculos/"]').first();
  await card.scrollIntoViewIfNeeded();

  // Tailwind v4 usa la propiedad CSS `translate` (no `transform`): -translate-y-1
  // computa como "0px -4px". Leemos la Y.
  const readTy = () =>
    card.evaluate((el) => {
      const tr = getComputedStyle(el).translate;
      if (!tr || tr === "none") return 0;
      const parts = tr.split(" ");
      return parts.length >= 2 ? parseFloat(parts[1] ?? "0") : 0;
    });

  expect(await readTy()).toBe(0); // en reposo, sin traslación
  await card.hover();
  await page.waitForTimeout(300);
  expect(await readTy()).toBeLessThan(0); // hover eleva (translateY negativo)

  // Foco por teclado: el ring de focus-visible está en el <a> completo (la card).
  await card.focus();
  await expect(card).toBeFocused();
});

// Números VISIBLES del contador (el span animado aria-hidden; el hermano
// sr-only ya trae el valor final para AT, así que no sirve para verificar que
// la ANIMACIÓN llegó al final).
function contadorVisible(page: Page) {
  return trustbar(page).locator('span[aria-hidden="true"]');
}

test("@smoke SEC-02 contador termina en el valor final", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });

  const bar = trustbar(page);
  await bar.scrollIntoViewIfNeeded();

  // El número visible sólo muestra el valor final (con sufijo) al terminar.
  const nums = contadorVisible(page);
  await expect(nums.filter({ hasText: "300+" })).toHaveCount(1);
  await expect(nums.filter({ hasText: "100%" })).toHaveCount(1);
  await expect(nums.filter({ hasText: "4.9" })).toHaveCount(1);
  await expect(nums.filter({ hasText: "12" })).toHaveCount(1);
});

test("@a11y contador bajo reduced-motion muestra el valor directo", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "load" });

  const bar = trustbar(page);
  await bar.scrollIntoViewIfNeeded();
  // Sin animación: el número visible es el valor final de inmediato.
  const nums = contadorVisible(page);
  await expect(nums.filter({ hasText: "300+" })).toHaveCount(1);
  await expect(nums.filter({ hasText: "4.9" })).toHaveCount(1);
});

test("screenshots SEC-02 y SEC-03 en 3 breakpoints × 2 temas", async ({ page }) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  test.slow(); // pesado (6× reload + capturas); margen de timeout bajo paralelismo
  for (const tema of ["dark", "light"] as const) {
    for (const bp of BREAKPOINTS) {
      await page.setViewportSize({ width: bp.w, height: bp.h });
      await page.goto("/", { waitUntil: "load" });
      await setTheme(page, tema);
      // reduced-motion (sticky): el contador ANM-10 muestra su valor final y el
      // stagger de las cards queda en su estado final → captura determinista.
      await capturaEstable(page);
      // El navbar sticky (backdrop-blur al scrollear + ícono del toggle) se
      // solapa sobre el tope de la sección y no es determinista; se captura aparte.
      await ocultarHeaderSticky(page);

      const bar = trustbar(page);
      await bar.scrollIntoViewIfNeeded();
      // Espera a que el número visible se asiente antes de capturar.
      await expect(
        bar.locator('span[aria-hidden="true"]').filter({ hasText: "4.9" }),
      ).toHaveCount(1);
      await bar.screenshot({ path: `shots/trustbar-${bp.name}-${tema}.png` });

      const feat = featured(page);
      await feat.scrollIntoViewIfNeeded();
      await capturaEstable(page);
      await feat.screenshot({ path: `shots/featured-${bp.name}-${tema}.png` });
    }
  }
});
