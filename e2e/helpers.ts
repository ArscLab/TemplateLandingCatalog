import { expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Breakpoints canónicos del LDD (mobile-first). El arnés toma un screenshot
 * por sección × breakpoint × tema a medida que las secciones existan.
 */
export const BREAKPOINTS = [
  { name: "mobile", w: 390, h: 844 },
  { name: "tablet", w: 768, h: 1024 },
  { name: "desktop", w: 1440, h: 900 },
] as const;

export type Theme = "dark" | "light";
export type BreakpointName = (typeof BREAKPOINTS)[number]["name"];

/**
 * Colecta errores de consola, errores de página (uncaught) y requests
 * fallidas durante la vida de la página. Devuelve un `assertClean()` para
 * llamar al final del test: si hubo algún error, el test falla listándolos.
 *
 * Un `console.error(...)` real o una request rota rompe el smoke — es el
 * mecanismo central del arnés, no se silencia.
 */
export function expectNoConsoleErrors(page: Page) {
  const errors: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`[console.error] ${msg.text()}`);
    }
  });

  page.on("pageerror", (err) => {
    // WebKit reporta los prefetch RSC de `<Link>` abortados al navegar como un
    // `pageerror` con el texto "...?_rsc=... due to access control checks." (su
    // forma de exponer un fetch cancelado). No es un error de la app —el mismo
    // prefetch en Chromium/Firefox se cancela silenciosamente— así que se ignora
    // igual que los requestfailed abortados. Se acota al patrón exacto (`_rsc=`
    // + "access control checks") para no tragar errores reales de CORS.
    const m = err.message ?? "";
    if (/_rsc=.*access control checks/i.test(m)) return;
    errors.push(`[pageerror] ${m}`);
  });

  page.on("requestfailed", (req) => {
    const failure = req.failure();
    // Ignorar cancelaciones deliberadas del navegador (aborted/cancelled), no son
    // fallos reales: al navegar, cada motor aborta los requests en vuelo
    // (prefetch de <Link>, HMR del dev server, chunks superados). El texto varía
    // por engine — Chromium: `net::ERR_ABORTED`; Firefox: `NS_BINDING_ABORTED`;
    // WebKit: `Request cancelled` / `Load request cancelled` / `cancelled`.
    const txt = failure?.errorText ?? "";
    if (/ERR_ABORTED|NS_BINDING_ABORTED|cancell?ed/i.test(txt)) return;
    errors.push(`[requestfailed] ${req.method()} ${req.url()} — ${txt || "unknown"}`);
  });

  return {
    errors,
    assertClean() {
      expect(errors, `Errores en consola/red:\n${errors.join("\n")}`).toEqual([]);
    },
  };
}

/**
 * Fija el tema escribiendo `theme` en localStorage y recargando, de modo que
 * el script anti-FOUC (paso 02) aplique `data-theme` antes de pintar.
 */
export async function setTheme(page: Page, tema: Theme) {
  await page.evaluate((t) => {
    document.documentElement.setAttribute("data-theme", t);
    try {
      window.localStorage.setItem("theme", t);
    } catch {}
  }, tema);
  await expect(page.locator("html")).toHaveAttribute("data-theme", tema);
}

/**
 * Screenshot a `shots/{seccion}-{bp}-{tema}.png`. Ajusta el viewport al
 * breakpoint solicitado antes de capturar.
 */
export async function shot(
  page: Page,
  seccion: string,
  bp: BreakpointName,
  tema: Theme,
) {
  const dims = BREAKPOINTS.find((b) => b.name === bp);
  if (dims) await page.setViewportSize({ width: dims.w, height: dims.h });
  await page.screenshot({
    path: `shots/${seccion}-${bp}-${tema}.png`,
    fullPage: true,
    // `caret: "hide"` (default) inyecta un inline `caret-color: transparent`
    // en cada <input>/<textarea>. En páginas con formularios client (FRM-01/02
    // hidratados) esa mutación puede ganarle a la hidratación bajo carga y
    // dispara un falso positivo de "hydration mismatch" en consola (un usuario
    // real nunca lo ve: nada le inyecta ese estilo). Mostramos el caret.
    caret: "initial",
  });
}

/**
 * Corre axe-core y falla ante cualquier violación seria o crítica.
 * Excluye las páginas de desarrollo (`_dev/`): el objetivo real es el sitio.
 */
export async function checkA11y(page: Page) {
  // Deja asentar animaciones de entrada (ANM-01 Reveal, spring del drawer): axe
  // mide contraste sobre colores COMPUESTOS, y un wrapper a opacidad intermedia
  // reporta falsos positivos de contraste. Medimos el estado final visible.
  await page.waitForTimeout(700);

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const serias = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );

  const resumen = serias
    .map((v) => `${v.id} (${v.impact}) — ${v.nodes.length} nodo(s): ${v.help}`)
    .join("\n");

  expect(serias, `Violaciones de accesibilidad serias/críticas:\n${resumen}`).toEqual(
    [],
  );
}
