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
 * SEC-04 (Cómo funciona), SEC-05 (Diferenciales), SEC-06 (Testimonios),
 * SEC-07 (FAQ con Accordion Radix CMP-05) — paso 14.
 */

function howItWorks(page: Page) {
  return page.locator("section").filter({ hasText: "Comprar tu auto es simple" });
}
function differentiators(page: Page) {
  return page.locator("section").filter({ hasText: "Por qué elegir Vértice" });
}
function testimonialsSection(page: Page) {
  return page.locator("section").filter({ hasText: "Lo que dicen nuestros clientes" });
}
function faqSection(page: Page) {
  return page.locator("section").filter({ hasText: "Preguntas frecuentes" });
}

test("@smoke SEC-04 exactamente 3 pasos numerados", async ({ page }) => {
  const guard = expectNoConsoleErrors(page);
  await page.goto("/", { waitUntil: "load" });

  const section = howItWorks(page);
  await expect(section.getByText("Busca y filtra")).toBeVisible();
  await expect(section.getByText("Revisa la ficha")).toBeVisible();
  await expect(section.getByText("Consulta por WhatsApp")).toBeVisible();

  // 3 círculos numerados (1, 2, 3), ni uno más.
  for (const n of ["1", "2", "3"]) {
    await expect(section.getByText(n, { exact: true })).toHaveCount(1);
  }

  guard.assertClean();
});

test("@smoke SEC-05 exactamente 4 features", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });

  const section = differentiators(page);
  await expect(section.getByRole("heading", { level: 3 })).toHaveCount(4);
  await expect(section.getByText("Stock siempre real")).toBeVisible();
  await expect(section.getByText("Datos transparentes")).toBeVisible();
  await expect(section.getByText("Atención directa")).toBeVisible();
  await expect(section.getByText("Unidades verificadas")).toBeVisible();
});

test("@smoke SEC-06 3 testimonios con avatar determinístico", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });

  const section = testimonialsSection(page);
  const avatars = section.getByRole("img").filter({ hasText: /^[A-Z]{1,2}$/ });
  await expect(avatars).toHaveCount(3);

  await expect(section.getByText("Diego M.")).toBeVisible();
  await expect(section.getByText("Sofía R.")).toBeVisible();
  await expect(section.getByText("Carlos T.")).toBeVisible();

  // Calificación anunciada por rol imagen (no un <span> genérico con aria-label).
  await expect(section.getByRole("img", { name: "Calificación 5 de 5" })).toHaveCount(3);

  // Mismo seed → mismo avatar: la clase (color determinístico por hash) no
  // cambia entre renders/reloads — es una función pura del seed, no random.
  const diegoAvatar = section
    .locator('[aria-label="Diego M."]')
    .first();
  const classBefore = await diegoAvatar.getAttribute("class");
  await page.reload({ waitUntil: "load" });
  const classAfter = await testimonialsSection(page)
    .locator('[aria-label="Diego M."]')
    .first()
    .getAttribute("class");
  expect(classAfter).toBe(classBefore);
});

test("@smoke SEC-07 accordion: teclado, single collapsible y primero abierto", async ({
  page,
  browserName,
}) => {
  const guard = expectNoConsoleErrors(page);
  await page.goto("/", { waitUntil: "load" });

  const section = faqSection(page);
  await section.scrollIntoViewIfNeeded();

  const triggers = section.getByRole("button");
  await expect(triggers).toHaveCount(5);

  // Primero abierto por defecto, el resto cerrados.
  await expect(triggers.nth(0)).toHaveAttribute("aria-expanded", "true");
  for (let i = 1; i < 5; i++) {
    await expect(triggers.nth(i)).toHaveAttribute("aria-expanded", "false");
  }

  // Click en otro item: abre ese y CIERRA el default (single).
  await triggers.nth(2).click();
  await expect(triggers.nth(2)).toHaveAttribute("aria-expanded", "true");
  await expect(triggers.nth(0)).toHaveAttribute("aria-expanded", "false");

  // Teclado: foco + Enter/Espacio alternan expand/collapse.
  await triggers.nth(2).focus();
  await page.keyboard.press("Enter");
  await expect(triggers.nth(2)).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Space");
  await expect(triggers.nth(2)).toHaveAttribute("aria-expanded", "true");

  // Navegación por teclado entre triggers.
  // Chromium/Firefox: Tab avanza al siguiente encabezado (y verifica de paso que
  // el panel abierto no mete elementos en el orden de tabulación).
  // WebKit/Safari: por diseño de la plataforma, Tab NO enfoca <button> salvo que
  // "Full Keyboard Access" esté activo (ajuste de macOS) — NO es un defecto de la
  // app. El patrón ARIA de accordion define ArrowDown como navegación entre
  // encabezados (foco roving dirigido por JS), que funciona en los 3 motores; en
  // WebKit verificamos con esa tecla, la canónica del patrón.
  await triggers.nth(2).focus();
  await page.keyboard.press(browserName === "webkit" ? "ArrowDown" : "Tab");
  await expect(triggers.nth(3)).toBeFocused();

  guard.assertClean();
});

test("@a11y FAQ accordion bajo reduced-motion expande sin animación de altura", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "load" });

  const section = faqSection(page);
  await section.scrollIntoViewIfNeeded();
  const triggers = section.getByRole("button");
  await triggers.nth(1).click();
  await expect(triggers.nth(1)).toHaveAttribute("aria-expanded", "true");

  const openContent = section.locator('[data-accordion-content][data-state="open"]').first();
  const animationName = await openContent.evaluate((el) => getComputedStyle(el).animationName);
  expect(animationName).toBe("none");
});

test("screenshots SEC-04/05/06/07 en 3 breakpoints × 2 temas", async ({ page }) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Test pesado (6× reload + 24 screenshots con esperas de reveal): ~24s en
  // solitario. Con más suites de screenshots corriendo en paralelo (detalle,
  // catálogo, hero, featured) el server de dev se satura y roza el timeout de
  // 30s; le damos margen (×3) sin cambiar su comportamiento.
  test.slow();
  for (const tema of ["dark", "light"] as const) {
    for (const bp of BREAKPOINTS) {
      await page.setViewportSize({ width: bp.w, height: bp.h });
      await page.goto("/", { waitUntil: "load" });
      await setTheme(page, tema);
      // reduced-motion (sticky) → los reveals de SEC-04/05/06/07 quedan en su
      // estado final aunque el scroll los dispare a media captura.
      await capturaEstable(page);
      // El navbar sticky (backdrop-blur al scrollear + ícono del toggle) se
      // solapa sobre el tope de la sección y no es determinista; se captura aparte.
      await ocultarHeaderSticky(page);

      const how = howItWorks(page);
      await how.scrollIntoViewIfNeeded();
      await capturaEstable(page);
      await how.screenshot({ path: `shots/how-it-works-${bp.name}-${tema}.png` });

      const diff = differentiators(page);
      await diff.scrollIntoViewIfNeeded();
      await capturaEstable(page);
      await diff.screenshot({ path: `shots/differentiators-${bp.name}-${tema}.png` });

      const testi = testimonialsSection(page);
      await testi.scrollIntoViewIfNeeded();
      await capturaEstable(page);
      await testi.screenshot({ path: `shots/testimonials-${bp.name}-${tema}.png` });

      const faq = faqSection(page);
      await faq.scrollIntoViewIfNeeded();
      await capturaEstable(page);
      await faq.screenshot({ path: `shots/faq-${bp.name}-${tema}.png` });
    }
  }
});
