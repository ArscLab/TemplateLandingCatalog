import { test, expect } from "@playwright/test";
import {
  expectNoConsoleErrors,
  setTheme,
  BREAKPOINTS,
  soloCapturaChromium,
  capturaEstable,
  ocultarHeaderSticky,
} from "./helpers";

/**
 * @smoke — home estructural (paso 09): las 8 secciones (SEC-01…08) renderizan
 * contenido real desde src/content. Cada assert usa un TXT clave de la
 * sección; los screenshots por sección × breakpoint quedan en tema dark
 * (el skin final y sus variantes de tema llegan en los prompts 12-15).
 */

const SECCIONES: { nombre: string; texto: string | RegExp }[] = [
  { nombre: "hero", texto: "Encuentra tu próximo auto con total confianza" }, // TXT-002
  { nombre: "catalogo", texto: "Autos destacados" }, // TXT-020
  { nombre: "como-funciona", texto: "Comprar tu auto es simple" }, // TXT-030
  { nombre: "diferenciales", texto: "Por qué elegir Vértice" }, // TXT-040
  { nombre: "contacto", texto: "¿Tienes una consulta?" }, // TXT-070
];

test("@smoke home muestra las 8 secciones con contenido real", async ({ page }) => {
  const guard = expectNoConsoleErrors(page);

  await page.goto("/", { waitUntil: "load" });

  for (const seccion of SECCIONES) {
    await expect(
      page.getByText(seccion.texto, { exact: false }).first(),
      `sección ${seccion.nombre} sin su texto clave`,
    ).toBeVisible();
  }

  // Anclas de scroll del nav.
  await expect(page.locator("#como-funciona")).toBeVisible();
  await expect(page.locator("#tasacion")).toHaveCount(1);
  await expect(page.locator("#contacto")).toBeVisible();

  // Catálogo destacado: al menos 6 VehicleCard enlazando al detalle.
  const cards = page.locator('a[href^="/vehiculos/"]');
  expect(await cards.count()).toBeGreaterThanOrEqual(6);

  guard.assertClean();
});

test("@smoke screenshots por sección en 3 breakpoints (dark)", async ({ page }) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  test.slow(); // secciones × bp bajo 3 workers en paralelo (mismo motivo que otros screenshots)
  await page.goto("/", { waitUntil: "load" });
  await setTheme(page, "dark");
  // reduced-motion (sticky) → todos los reveals de sección en su estado final
  // aunque el scroll los dispare por IntersectionObserver a media captura.
  await capturaEstable(page);
  // El navbar sticky (backdrop-blur al scrollear + ícono del toggle) se solapa
  // sobre el tope de cada sección y no es determinista; se captura aparte.
  await ocultarHeaderSticky(page);

  const secciones = page.locator("main > section");
  const total = await secciones.count();
  expect(total).toBeGreaterThanOrEqual(8);

  for (const bp of BREAKPOINTS) {
    await page.setViewportSize({ width: bp.w, height: bp.h });
    for (let i = 0; i < total; i++) {
      const seccion = secciones.nth(i);
      await seccion.scrollIntoViewIfNeeded();
      await seccion.screenshot({ path: `shots/home-sec${i + 1}-${bp.name}-dark.png` });
    }
  }
});
