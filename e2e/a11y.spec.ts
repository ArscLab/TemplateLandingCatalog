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

// SEC-10/11/12 — detalle del vehículo con la galería (CMP-16) montada: viewport
// focusable, flechas/thumbs con label, SpecList (<dl>) y badge por texto.
test("@a11y detalle del vehículo (galería) sin violaciones serias", async ({ page }) => {
  await page.goto("/vehiculos/toyota-corolla-2021", { waitUntil: "load" });
  await expect(page.locator('[aria-roledescription="galería"]')).toBeVisible();
  await checkA11y(page);
});

// FRM-01 con errores inline visibles: role="alert"/aria-invalid/aria-describedby
// deben quedar accesibles (contraste del texto destructive incluido).
test("@a11y formulario de contacto con errores visibles sin violaciones serias", async ({
  page,
}) => {
  await page.goto("/#contacto", { waitUntil: "load" });
  await page.locator("#contacto form").first().getByRole("button", {
    name: "Enviar consulta",
  }).click();
  await expect(page.getByText("Ingresa tu nombre (mínimo 2 caracteres).")).toBeVisible();
  await checkA11y(page);
});

// CMP-08 — el menú mobile (Radix Dialog) abierto debe ser accesible.
test("@a11y menú mobile abierto sin violaciones serias", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "load" });
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await checkA11y(page);
});

// FRM-02 / CMP-04 — el modal de tasación abierto (focus trap, title/description).
test("@a11y modal de tasación abierto sin violaciones serias", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await page.getByRole("button", { name: "Vende tu auto" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await checkA11y(page);
});

// CMP-05 — FAQ accordion con un item expandido (aria-expanded/region).
test("@a11y accordion FAQ abierto sin violaciones serias", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  const faq = page.locator("section").filter({ hasText: "Preguntas frecuentes" });
  await faq.scrollIntoViewIfNeeded();
  // El primer item abre por defecto; abrimos otro para tener ≥2 estados presentes.
  const trigger = faq.getByRole("button").nth(1);
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await checkA11y(page);
});
