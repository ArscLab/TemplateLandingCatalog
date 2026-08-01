import { test, expect, type Page } from "@playwright/test";
import {
  expectNoConsoleErrors,
  setTheme,
  BREAKPOINTS,
  soloCapturaChromium,
  capturaEstable,
} from "./helpers";

/**
 * SEC-09 — Catálogo /vehiculos con FilterSidebar (CMP-15) por URL (paso 16).
 * El estado de filtros vive en searchParams: el client hace router.replace y el
 * server re-renderiza. Verificamos: la URL cambia, el server-render respeta los
 * params (compartible/indexable), el contador coincide con las cards, el vacío
 * ofrece limpiar, y el drawer mobile es accesible.
 *
 * Con el viewport por defecto (Desktop Chrome, 1280px) el sidebar `lg:block` es
 * visible y sus checkboxes son directamente clicables.
 */

// Links de card = /vehiculos/{slug} (los del nav/footer apuntan a /vehiculos sin slug).
function cards(page: Page) {
  return page.locator('a[href^="/vehiculos/"]');
}

function contador(page: Page) {
  return page.getByRole("status");
}

test("@smoke marca=Toyota escribe la URL, filtra el grid y el contador coincide", async ({
  page,
}) => {
  const guard = expectNoConsoleErrors(page);
  await page.goto("/vehiculos", { waitUntil: "load" });

  await expect(cards(page)).toHaveCount(12); // catálogo completo

  await page.getByRole("checkbox", { name: "Toyota" }).click();

  await expect(page).toHaveURL(/[?&]marca=toyota/);
  // Toyota: Corolla XEI + Hilux SRV.
  await expect(cards(page)).toHaveCount(2);
  await expect(cards(page).filter({ hasText: "Corolla" })).toHaveCount(1);
  await expect(cards(page).filter({ hasText: "Hilux" })).toHaveCount(1);
  await expect(cards(page).filter({ hasText: "Golf" })).toHaveCount(0);
  // El contador (aria-live) coincide con las cards.
  await expect(contador(page)).toHaveText("2 vehículos disponibles");

  guard.assertClean();
});

test("@smoke estado=Disponible excluye vendidos y reservados", async ({ page }) => {
  await page.goto("/vehiculos", { waitUntil: "load" });

  await page.getByRole("checkbox", { name: "Disponible" }).click();

  await expect(page).toHaveURL(/[?&]estado=disponible/);
  await expect(cards(page)).toHaveCount(8);
  // Ninguna card muestra el badge de estado no-disponible.
  await expect(cards(page).filter({ hasText: "Vendido" })).toHaveCount(0);
  await expect(cards(page).filter({ hasText: "Reservado" })).toHaveCount(0);
  await expect(contador(page)).toHaveText("8 vehículos disponibles");
});

test("@smoke dos marcas serializan ?marca=toyota&marca=honda", async ({ page }) => {
  await page.goto("/vehiculos", { waitUntil: "load" });

  await page.getByRole("checkbox", { name: "Toyota" }).click();
  // Espera a que el primer filtro esté en la URL (el handler cierra sobre
  // searchParams): así el segundo click parte del estado ya actualizado.
  await expect(page).toHaveURL(/marca=toyota/);
  await page.getByRole("checkbox", { name: "Honda" }).click();

  await expect(page).toHaveURL(/marca=toyota/);
  await expect(page).toHaveURL(/marca=honda/);
  // Toyota (2) + Honda Civic (1) = 3.
  await expect(cards(page)).toHaveCount(3);
  await expect(contador(page)).toHaveText("3 vehículos disponibles");
});

test("@smoke filtro sin resultados muestra el vacío (TXT-093) y limpiar restaura", async ({
  page,
}) => {
  // Toyota + Vendido: no hay ninguno → estado vacío.
  await page.goto("/vehiculos?marca=toyota&estado=vendido", { waitUntil: "load" });

  await expect(cards(page)).toHaveCount(0);
  await expect(
    page.getByText("No encontramos autos con esos filtros. Prueba ampliar tu búsqueda."),
  ).toBeVisible();

  // El "Limpiar filtros" del vacío es un link (el del sidebar es un botón).
  await page.getByRole("link", { name: "Limpiar filtros" }).click();

  await page.waitForURL("**/vehiculos");
  await expect(cards(page)).toHaveCount(12);
});

test("@smoke URL compartible: /vehiculos?marca=ford se server-renderiza filtrado", async ({
  page,
}) => {
  // Navegación directa (sin interacción): el server debe respetar el param.
  await page.goto("/vehiculos?marca=ford", { waitUntil: "load" });

  // Ford: Ranger XLT + Focus SE.
  await expect(cards(page)).toHaveCount(2);
  await expect(cards(page).filter({ hasText: "Ranger" })).toHaveCount(1);
  await expect(cards(page).filter({ hasText: "Focus" })).toHaveCount(1);
  await expect(contador(page)).toHaveText("2 vehículos disponibles");
  // El checkbox correspondiente aparece marcado al hidratar (lee la URL).
  await expect(page.getByRole("checkbox", { name: "Ford" })).toBeChecked();
});

test("@smoke drawer mobile: abre, filtra y actualiza la URL", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/vehiculos", { waitUntil: "load" });

  // En mobile el sidebar está oculto; se filtra desde el drawer.
  const trigger = page.getByRole("button", { name: "Filtros" });
  await expect(trigger).toBeVisible();
  await trigger.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("checkbox", { name: "Toyota" }).click();

  await expect(page).toHaveURL(/[?&]marca=toyota/);
  await expect(contador(page)).toHaveText("2 vehículos disponibles");

  // Cierra por Esc (focus trap / Esc los da Radix).
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("screenshots del catálogo (default, filtrado, vacío) en 3 breakpoints × 2 temas", async ({
  page,
}) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  test.slow(); // pesado (6× reload + capturas); margen de timeout bajo paralelismo
  for (const tema of ["dark", "light"] as const) {
    for (const bp of BREAKPOINTS) {
      await page.setViewportSize({ width: bp.w, height: bp.h });

      await page.goto("/vehiculos", { waitUntil: "load" });
      await setTheme(page, tema);
      await capturaEstable(page);
      await page.screenshot({ path: `shots/catalogo-${bp.name}-${tema}.png`, fullPage: true });

      await page.goto("/vehiculos?marca=toyota&marca=honda", { waitUntil: "load" });
      await setTheme(page, tema);
      await capturaEstable(page);
      await page.screenshot({
        path: `shots/catalogo-filtrado-${bp.name}-${tema}.png`,
        fullPage: true,
      });

      await page.goto("/vehiculos?marca=toyota&estado=vendido", { waitUntil: "load" });
      await setTheme(page, tema);
      await capturaEstable(page);
      await page.screenshot({
        path: `shots/catalogo-vacio-${bp.name}-${tema}.png`,
        fullPage: true,
      });
    }
  }

  // Drawer mobile abierto.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/vehiculos", { waitUntil: "load" });
  await page.getByRole("button", { name: "Filtros" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await capturaEstable(page);
  await page.screenshot({ path: `shots/catalogo-drawer-mobile.png`, fullPage: true });
});
