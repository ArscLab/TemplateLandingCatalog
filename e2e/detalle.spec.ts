import { test, expect, type Page } from "@playwright/test";
import {
  expectNoConsoleErrors,
  setTheme,
  BREAKPOINTS,
  soloCapturaChromium,
  capturaEstable,
} from "./helpers";

/**
 * SEC-10/11/12 — detalle del vehículo (paso 17): Gallery (CMP-16), SpecList
 * (CMP-18), WhatsAppButton inline + flotante (CMP-17) y relacionados (SEC-12).
 * Verificamos: cambio de imagen por teclado/thumb SIN CLS, badge por estado,
 * href wa.me con {modelo}/{id}, CTA de vendido (TXT-099), flotante al scrollear
 * y 3 relacionados distintos.
 */

const COROLLA = "/vehiculos/toyota-corolla-2021"; // disponible, 3 fotos
const TUCSON = "/vehiculos/hyundai-tucson-2021"; // vendido

function viewport(page: Page) {
  return page.locator('[aria-roledescription="galería"] > div').first();
}

test("@smoke galería cambia imagen por teclado/thumb sin CLS; badge y alt presentes", async ({
  page,
}) => {
  const guard = expectNoConsoleErrors(page);
  await page.goto(COROLLA, { waitUntil: "load" });

  // Alt de la imagen principal (TXT-094).
  await expect(page.getByRole("img", { name: "Foto de Corolla XEI 2021" }).first()).toBeVisible();
  // Badge de estado por TEXTO (no sólo color).
  await expect(page.getByText("Disponible").first()).toBeVisible();

  const thumb1 = page.getByRole("button", { name: "Ver foto 1 de 3" });
  const thumb2 = page.getByRole("button", { name: "Ver foto 2 de 3" });
  const thumb3 = page.getByRole("button", { name: "Ver foto 3 de 3" });
  await expect(thumb1).toHaveAttribute("aria-current", "true");

  // Caja de la galería antes de navegar (relación 4:3 fija → CLS 0).
  const boxAntes = await viewport(page).boundingBox();

  // Teclado ←/→ sobre el viewport focusable.
  await viewport(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(thumb2).toHaveAttribute("aria-current", "true");
  await expect(thumb1).not.toHaveAttribute("aria-current", "true");

  // Click en thumb.
  await thumb3.click();
  await expect(thumb3).toHaveAttribute("aria-current", "true");

  // La caja no cambió de tamaño (sin CLS).
  const boxDespues = await viewport(page).boundingBox();
  expect(boxAntes).not.toBeNull();
  expect(boxDespues).not.toBeNull();
  expect(boxDespues!.width).toBeCloseTo(boxAntes!.width, 0);
  expect(boxDespues!.height).toBeCloseTo(boxAntes!.height, 0);

  guard.assertClean();
});

test("@smoke WhatsApp inline arma wa.me con {modelo} e {id}", async ({ page }) => {
  await page.goto(COROLLA, { waitUntil: "load" });

  const cta = page.getByRole("link", { name: /Consultar por este vehículo — Corolla XEI 2021/ });
  const href = await cta.getAttribute("href");
  expect(href).not.toBeNull();
  expect(href!).toMatch(/^https:\/\/wa\.me\/5215555555555\?text=/);

  const decoded = decodeURIComponent(href!);
  expect(decoded).toContain("Corolla XEI"); // {modelo} sustituido, no literal
  expect(decoded).toContain("v-001"); // {id} sustituido
  expect(decoded).not.toContain("{modelo}");
  expect(decoded).not.toContain("{id}");
});

test("@smoke vehículo vendido: badge Vendido + CTA TXT-099 que sigue enlazando a WhatsApp", async ({
  page,
}) => {
  await page.goto(TUCSON, { waitUntil: "load" });

  await expect(page.getByText("Vendido").first()).toBeVisible();

  const cta = page.getByRole("link", {
    name: /Consultar disponibilidad similar — Tucson Limited 2021/,
  });
  await expect(cta).toBeVisible();
  const href = await cta.getAttribute("href");
  expect(href!).toMatch(/^https:\/\/wa\.me\/5215555555555\?text=/);
  expect(decodeURIComponent(href!)).toContain("v-008");
});

test("@smoke flotante aparece al salir el inline del viewport", async ({ page }) => {
  await page.goto(COROLLA, { waitUntil: "load" });

  // Con el inline en pantalla, sólo hay UN enlace WhatsApp del vehículo.
  const enlaces = page.getByRole("link", { name: /— Corolla XEI 2021/ });
  await expect(enlaces).toHaveCount(1);

  // Al scrollear al fondo (relacionados), el inline sale → aparece el flotante.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(enlaces).toHaveCount(2);
});

test("@a11y flotante bajo reduced-motion aparece sin pulso (sin errores)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const guard = expectNoConsoleErrors(page);
  await page.goto(COROLLA, { waitUntil: "load" });

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.getByRole("link", { name: /— Corolla XEI 2021/ })).toHaveCount(2);

  guard.assertClean();
});

test("@smoke relacionados: 3 distintos, cada uno enlaza a su detalle", async ({ page }) => {
  await page.goto(COROLLA, { waitUntil: "load" });

  const rel = page.locator('section[aria-labelledby="relacionados-titulo"] a[href^="/vehiculos/"]');
  await expect(rel).toHaveCount(3);

  const hrefs = await rel.evaluateAll((els) =>
    els.map((el) => (el as HTMLAnchorElement).getAttribute("href")),
  );
  // Todos distintos y ninguno es el vehículo actual.
  expect(new Set(hrefs).size).toBe(3);
  expect(hrefs).not.toContain(COROLLA);
});

test("screenshots del detalle (galería, ficha, flotante) en 3 breakpoints × 2 temas", async ({
  page,
}) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  test.slow(); // pesado (6× reload + capturas); margen de timeout bajo paralelismo
  // Screenshots de viewport (fullPage:false) para mantener el test liviano y no
  // saturar los workers paralelos (galería + ficha entran arriba del pliegue).
  for (const tema of ["dark", "light"] as const) {
    for (const bp of BREAKPOINTS) {
      await page.setViewportSize({ width: bp.w, height: bp.h });
      await page.goto(COROLLA, { waitUntil: "load" });
      await setTheme(page, tema);
      await expect(
        page.getByRole("img", { name: "Foto de Corolla XEI 2021" }).first(),
      ).toBeVisible();
      await capturaEstable(page);
      await page.screenshot({ path: `shots/detalle-${bp.name}-${tema}.png` });

      // Flotante visible: scroll al fondo. El CTA flotante entra con un spring;
      // `capturaEstable` (reduced-motion) lo fija en su estado final antes de la
      // captura para no atrapar la animación a media opacidad.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(page.getByRole("link", { name: /— Corolla XEI 2021/ })).toHaveCount(2);
      await capturaEstable(page);
      await page.screenshot({ path: `shots/detalle-flotante-${bp.name}-${tema}.png` });
    }
  }
});
