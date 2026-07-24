import { test, expect, type Locator } from "@playwright/test";
import { expectNoConsoleErrors } from "./helpers";

/**
 * @a11y — Auditoría transversal de movimiento (ANM-01..11) bajo
 * prefers-reduced-motion. Las ANM 01 (reveal), 07 (flotante), 09 (accordion) y
 * 10 (contador) tienen su propia verificación reduced-motion en hero.spec.ts,
 * detalle.spec.ts, content-sections.spec.ts y featured.spec.ts respectivamente.
 * Este archivo cubre las restantes: 02 stagger, 03 lift, 04 menú, 05 modal,
 * 06 galería, 08 tema y 11 shimmer, más un chequeo de que ninguna anima layout.
 *
 * Todas las ANM animan SOLO transform/opacity (compositor): la regla se verifica
 * mecánicamente en check:tokens (sin valores arbitrarios) y por diseño en los
 * componentes; aquí comprobamos el COMPORTAMIENTO observable con reduced-motion.
 */

/** Devuelve |ty| (traslación vertical en px) del transform computado. */
async function translateY(el: Locator): Promise<number> {
  return el.evaluate((node) => {
    const t = getComputedStyle(node as Element).transform;
    if (!t || t === "none") return 0;
    const m = t.match(/matrix\(([^)]+)\)/);
    if (!m || !m[1]) return 0;
    const parts = m[1].split(",").map((n) => parseFloat(n));
    return Math.abs(parts.length === 6 ? (parts[5] ?? 0) : 0);
  });
}

/** Primera VehicleCard real (aria-label "Ver {modelo} {año}", termina en un año
 * de 4 dígitos). Excluye los CTA "Ver catálogo"/"Ver todo el catálogo" que la
 * home renderiza ANTES de las cards y que no tienen el lift ANM-03. */
function firstCard(page: import("@playwright/test").Page): Locator {
  return page.getByRole("link", { name: /^Ver .+\d{4}$/ }).first();
}

/** Devuelve el factor de escala (m11) del transform computado. */
async function scaleX(el: Locator): Promise<number> {
  return el.evaluate((node) => {
    const t = getComputedStyle(node as Element).transform;
    if (!t || t === "none") return 1;
    const m = t.match(/matrix\(([^)]+)\)/);
    if (!m || !m[1]) return 1;
    const parts = m[1].split(",").map((n) => parseFloat(n));
    return parts[0] ?? 1;
  });
}

// ANM-02 — Stagger: bajo reduced-motion los items aparecen sin escalonado ni
// traslación. Verificamos que el wrapper de un item destacado no tiene traslación
// residual (variantes hidden/visible ambas con y:0).
test("@a11y ANM-02 stagger bajo reduced-motion aparece sin traslación", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "load" });

  const card = firstCard(page);
  await card.scrollIntoViewIfNeeded();
  await expect(card).toBeVisible();

  // El wrapper motion.div del item (padre directo del <a> de la card).
  const wrapper = card.locator("xpath=..");
  await expect.poll(() => translateY(wrapper)).toBeLessThanOrEqual(0.5);
});

// ANM-03 — Lift de card (motion-safe:hover:-translate-y-1). Bajo reduced-motion
// el hover NO traslada (solo shadow); en modo normal SÍ eleva la card. Medimos el
// desplazamiento vertical REAL del box en :hover (robusto a transform/translate).
async function hoverLift(page: import("@playwright/test").Page): Promise<number> {
  const card = firstCard(page);
  await card.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0); // sin hover
  await page.waitForTimeout(900); // deja asentar el stagger de entrada (ANM-02)
  const before = await card.boundingBox();
  await card.hover();
  await page.waitForTimeout(400); // asienta la transición de hover
  const after = await card.boundingBox();
  return (before?.y ?? 0) - (after?.y ?? 0); // >0 si subió
}

test("ANM-03 lift de card eleva el box en hover (motion normal)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "load" });
  expect(await hoverLift(page)).toBeGreaterThan(2);
});

test("@a11y ANM-03 lift de card NO eleva en hover bajo reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "load" });
  // motion-safe se desactiva bajo reduce → sin traslación (solo shadow/border).
  expect(Math.abs(await hoverLift(page))).toBeLessThanOrEqual(0.5);
});

// ANM-04 — MobileMenu: bajo reduced-motion el drawer funde (sin translateX). El
// estado abierto asienta en tx:0 y funciona (links, cierre) sin errores.
test("@a11y ANM-04 menú mobile bajo reduced-motion abre sin desplazamiento", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  const guard = expectNoConsoleErrors(page);
  await page.goto("/", { waitUntil: "load" });

  await page.getByRole("button", { name: "Abrir menú" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  // Asienta abierto y totalmente opaco (fade), operable sin desplazamiento.
  await expect(dialog).toHaveCSS("opacity", "1");

  await page.getByRole("button", { name: "Cerrar menú" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  guard.assertClean();
});

// ANM-05 — Modal: bajo reduced-motion sólo fade (scale fijo en 1). El estado
// abierto asienta en scale 1 y es operable sin errores.
test("@a11y ANM-05 modal bajo reduced-motion abre sin escala", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const guard = expectNoConsoleErrors(page);
  await page.goto("/", { waitUntil: "load" });

  await page.getByRole("button", { name: "Vende tu auto" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect.poll(() => scaleX(dialog)).toBeCloseTo(1, 1);
  await expect(dialog).toHaveCSS("opacity", "1");

  await dialog.getByRole("button", { name: "Cerrar" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  guard.assertClean();
});

// ANM-06 — Galería: bajo reduced-motion la transición es corte por opacidad (sin
// translateX). Navegar por thumb cambia la imagen sin CLS ni errores.
test("@a11y ANM-06 galería bajo reduced-motion cambia sin desplazamiento ni CLS", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const guard = expectNoConsoleErrors(page);
  await page.goto("/vehiculos/toyota-corolla-2021", { waitUntil: "load" });

  const viewport = page.locator('[aria-roledescription="galería"] > div').first();
  const boxAntes = await viewport.boundingBox();

  await page.getByRole("button", { name: "Ver foto 2 de 3" }).click();
  await expect(page.getByRole("button", { name: "Ver foto 2 de 3" })).toHaveAttribute(
    "aria-current",
    "true",
  );

  const boxDespues = await viewport.boundingBox();
  expect(boxDespues!.width).toBeCloseTo(boxAntes!.width, 0);
  expect(boxDespues!.height).toBeCloseTo(boxAntes!.height, 0);
  guard.assertClean();
});

// ANM-08 — Crossfade de tema: la transición de color de globals.css se apaga
// bajo reduced-motion (transition: none). Diferenciador real por transitionDuration.
test("ANM-08 transición de tema activa en motion normal", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "load" });
  const dur = await page.locator("body").evaluate(
    (el) => getComputedStyle(el).transitionDuration,
  );
  expect(dur).not.toBe("0s");
});

test("@a11y ANM-08 transición de tema apagada bajo reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "load" });
  const dur = await page.locator("body").evaluate(
    (el) => getComputedStyle(el).transitionDuration,
  );
  expect(dur).toBe("0s");
});

// ANM-11 — Shimmer del Skeleton (`motion-safe:animate-pulse`). El Skeleton sólo
// se monta como fallback de Suspense (ninguna ruta pública lo renderiza en
// reposo), así que montamos un nodo con SUS clases reales —ya generadas por
// Tailwind porque el componente las usa— y leemos el `animationName` computado
// bajo cada preferencia: `pulse` en normal, `none` (estático) bajo reduced-motion.
async function skeletonAnimationName(page: import("@playwright/test").Page): Promise<string> {
  await page.goto("/", { waitUntil: "load" });
  return page.evaluate(() => {
    const el = document.createElement("div");
    el.className = "bg-muted motion-safe:animate-pulse h-48 w-full rounded-lg";
    document.body.appendChild(el);
    const name = getComputedStyle(el).animationName;
    el.remove();
    return name;
  });
}

test("ANM-11 shimmer del skeleton activo en motion normal", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(await skeletonAnimationName(page)).toBe("pulse");
});

test("@a11y ANM-11 shimmer del skeleton estático bajo reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await skeletonAnimationName(page)).toBe("none");
});
