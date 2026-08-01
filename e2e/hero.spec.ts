import { test, expect, type Page } from "@playwright/test";
import {
  expectNoConsoleErrors,
  setTheme,
  shot,
  BREAKPOINTS,
  soloCapturaChromium,
  capturaEstable,
} from "./helpers";

/**
 * SEC-01 — Hero skin final + QuickSearch funcional (paso 12).
 *  - Above-the-fold a 1440×900: H1, subheadline, los 3 campos del buscador y el
 *    CTA primario quedan dentro del viewport sin scroll.
 *  - QuickSearch navega a /vehiculos con los params correctos y el catálogo filtra.
 *  - Reveal (ANM-01) respeta prefers-reduced-motion: el contenido aparece sin
 *    traslación.
 *  - Screenshots del Hero en 3 breakpoints × 2 temas.
 */

const SUBHEAD = "Autos usados seleccionados y verificados"; // TXT-003

async function boxWithinViewport(page: Page, box: { y: number; height: number } | null) {
  expect(box, "elemento sin bounding box").not.toBeNull();
  const vh = page.viewportSize()!.height;
  expect(box!.y, "elemento por encima del viewport").toBeGreaterThanOrEqual(0);
  expect(
    box!.y + box!.height,
    `elemento cortado bajo el fold (bottom ${box!.y + box!.height} > ${vh})`,
  ).toBeLessThanOrEqual(vh);
}

test("@smoke Hero above-the-fold a 1440×900 (H1+subhead+buscador+CTA sin scroll)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });

  const h1 = page.getByRole("heading", { level: 1 });
  const subhead = page.getByText(SUBHEAD, { exact: false });
  const cta = page.getByRole("link", { name: "Ver catálogo" });
  const form = page.getByRole("form", { name: "Buscar" });
  const combos = form.getByRole("combobox");

  await expect(h1).toBeVisible();
  await expect(subhead).toBeVisible();
  await expect(cta).toBeVisible();
  await expect(combos).toHaveCount(3);

  await boxWithinViewport(page, await h1.boundingBox());
  await boxWithinViewport(page, await subhead.boundingBox());
  await boxWithinViewport(page, await cta.boundingBox());
  // El buscador es el bloque más bajo del Hero: si su caja entra, todo entra.
  await boxWithinViewport(page, await form.boundingBox());
});

test("@smoke QuickSearch navega con params y el catálogo filtra", async ({ page }) => {
  const guard = expectNoConsoleErrors(page);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });

  const form = page.getByRole("form", { name: "Buscar" });
  await form.getByLabel("Marca").selectOption("toyota");
  await form.getByLabel("Año").selectOption("2020-2021");
  await form.getByLabel("Precio").selectOption("medio");
  await form.getByRole("button", { name: "Buscar" }).click();

  await page.waitForURL(/\/vehiculos\?/);
  const url = new URL(page.url());
  expect(url.searchParams.get("marca")).toBe("toyota");
  expect(url.searchParams.get("anioMin")).toBe("2020");
  expect(url.searchParams.get("anioMax")).toBe("2021");
  expect(url.searchParams.get("precioMin")).toBe("250001");
  expect(url.searchParams.get("precioMax")).toBe("350000");

  // El catálogo se renderiza filtrado: contador == cards y menos que el total.
  const contadorTexto = await page.getByText(/vehículos disponibles/).first().textContent();
  const filtrado = Number(contadorTexto?.match(/\d+/)?.[0]);
  expect(filtrado).toBeGreaterThan(0);
  expect(filtrado).toBeLessThan(12);
  const cards = page.locator('a[href^="/vehiculos/"]');
  expect(await cards.count()).toBe(filtrado);

  guard.assertClean();
});

test("@smoke QuickSearch vacío navega a /vehiculos sin params (ver todo)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });

  await page.getByRole("form", { name: "Buscar" }).getByRole("button", { name: "Buscar" }).click();
  await page.waitForURL(/\/vehiculos$/);
  expect(new URL(page.url()).searchParams.toString()).toBe("");
});

test("@a11y Reveal respeta prefers-reduced-motion (sin traslación)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "load" });

  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toBeVisible();

  // El wrapper Reveal del H1 no debe tener traslación vertical residual: bajo
  // reduced-motion las variantes hidden/visible ambas usan y:0. Se sondea hasta
  // que asiente porque la detección de reduced-motion + whileInView se resuelven
  // tras la hidratación (racy bajo carga si se lee de una sola vez).
  const revealWrapper = h1.locator("xpath=ancestor::div[@data-reveal][1]");
  await expect
    .poll(async () =>
      revealWrapper.evaluate((el) => {
        const t = getComputedStyle(el).transform;
        if (!t || t === "none") return 0;
        const m = t.match(/matrix\(([^)]+)\)/);
        if (!m || !m[1]) return 0;
        const parts = m[1].split(",").map((n) => parseFloat(n));
        return Math.abs(parts.length === 6 ? (parts[5] ?? 0) : 0); // |ty|
      }),
    )
    .toBeLessThanOrEqual(0.5);
});

test("screenshots Hero (above-the-fold) en 3 breakpoints × 2 temas", async ({ page }) => {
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
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // Estado determinista (reduced-motion → reveal en su estado final + settle).
      await capturaEstable(page);
      await page.screenshot({ path: `shots/hero-${bp.name}-${tema}.png` });
    }
  }
});
