import { test } from "@playwright/test";
import { checkA11y, setTheme } from "./helpers";

/**
 * @a11y — axe-core sobre `/` en ambos temas. Falla ante violaciones serias o
 * críticas. A medida que existan más rutas con contenido, se agregan aquí.
 * Las páginas `_dev/` quedan fuera de scope: el objetivo es el sitio público.
 */
const TEMAS = ["dark", "light"] as const;

for (const tema of TEMAS) {
  test(`@a11y home sin violaciones serias — tema ${tema}`, async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    await setTheme(page, tema);
    await checkA11y(page);
  });
}
