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
 * Loguea en el panel de Payload (`/admin`) con las credenciales del admin
 * sembrado (`PAYLOAD_ADMIN_EMAIL` / `PAYLOAD_ADMIN_PASSWORD`, cargadas por
 * `playwright.config.ts`). Los campos del login de Payload 3.x son `#field-email`
 * y `#field-password`; el submit es el único `button[type=submit]` de la página.
 *
 * Idempotente: si el context ya tiene sesión (`payload-token`), `/admin/login`
 * redirige al dashboard y no hay form → se salta el login. Espera a que el
 * campo email se desmonte (dashboard cargado) antes de devolver.
 */
export async function loginAdmin(page: Page) {
  // El form de login es un client component. Si se envía ANTES de que React
  // monte el onSubmit, el click dispara un submit NATIVO que recarga el login
  // sin autenticar. Bajo contención (dev compilando varias rutas) `networkidle`
  // no garantiza la hidratación, así que reintentamos: cada intento re-navega a
  // un login limpio y le da otra chance a la hidratación.
  for (let intento = 1; intento <= 3; intento++) {
    await page.goto("/admin/login");

    const emailField = page.locator("#field-email");
    // Ya hay sesión: /admin/login redirige al dashboard, no hay form.
    if ((await emailField.count()) === 0 && !page.url().includes("/admin/login")) {
      return;
    }

    await emailField.fill(process.env.PAYLOAD_ADMIN_EMAIL!);
    await page.fill("#field-password", process.env.PAYLOAD_ADMIN_PASSWORD!);
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.locator('form button[type="submit"]').first().click();

    try {
      // Login OK ⇒ Payload navega al dashboard (fuera de /login).
      await page.waitForURL((u) => !u.pathname.endsWith("/login"), { timeout: 10_000 });
      // Confirmación POSITIVA de sesión: en el panel autenticado el form de
      // login no existe. Salir de /login no alcanza: bajo contención (2 workers
      // compilando /admin en paralelo con `next dev`) la navegación post-login
      // puede resolver antes de que la cookie `payload-token` se comprometa, y
      // la primera ruta protegida rebota a /admin/login. Verificamos que el
      // campo email quedó desmontado y que NO reaparece antes de dar por buena
      // la sesión; si rebota, el catch reintenta con un login limpio.
      await expect(page.locator("#field-email")).toHaveCount(0, { timeout: 10_000 });
      await page.waitForLoadState("networkidle").catch(() => {});
      if (page.url().includes("/admin/login")) throw new Error("rebote a /admin/login");
      return;
    } catch {
      // Submit nativo (form sin hidratar) o rebote a login: reintentar.
    }
  }
  throw new Error("loginAdmin: no se pudo iniciar sesión tras 3 intentos");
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
