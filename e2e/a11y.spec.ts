import { test, expect } from "@playwright/test";
import { checkA11y, setTheme } from "./helpers";

/**
 * @a11y — axe-core sobre las rutas públicas en ambos temas. Falla ante
 * violaciones serias o críticas. Las páginas `_dev/` quedan fuera de scope.
 */
const TEMAS = ["dark", "light"] as const;

for (const tema of TEMAS) {
  test(`@a11y home sin violaciones serias — tema ${tema}`, async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    await setTheme(page, tema);
    await checkA11y(page);
  });

  // SEC-09 — el FilterSidebar (CMP-15) usa fieldset/legend + checkboxes reales
  // asociados a su label, y el contador un contenedor aria-live. Verificamos que
  // no introduce violaciones, con filtros activos (server-render) incluidos.
  test(`@a11y catálogo con filtros sin violaciones serias — tema ${tema}`, async ({ page }) => {
    await page.goto("/vehiculos?marca=toyota&estado=disponible", { waitUntil: "load" });
    await setTheme(page, tema);
    await checkA11y(page);
  });
}

// El drawer mobile (Radix Dialog, focus trap) también debe ser accesible abierto.
test("@a11y drawer de filtros mobile sin violaciones serias", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/vehiculos", { waitUntil: "load" });
  await page.getByRole("button", { name: "Filtros" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await checkA11y(page);
});
