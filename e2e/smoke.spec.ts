import { test, expect } from "@playwright/test";
import { expectNoConsoleErrors, setTheme, shot } from "./helpers";

/**
 * @smoke — humo de carga: cada ruta responde OK, sin errores de consola ni
 * requests fallidas, y deja un screenshot desktop/dark como evidencia.
 *
 * `ready: false` marca rutas aún no construidas (se desbloquean en los
 * prompts 09/10 que crean el shell y las páginas). Al activarlas basta
 * cambiar el flag: el test se ejecuta sin más cambios.
 */
const RUTAS: { nombre: string; path: string; ready: boolean }[] = [
  { nombre: "home", path: "/", ready: true },
  { nombre: "vehiculos", path: "/vehiculos", ready: false },
  { nombre: "detalle", path: "/vehiculos/toyota-corolla-2021", ready: false },
  { nombre: "gracias", path: "/gracias", ready: false },
  { nombre: "privacidad", path: "/privacidad", ready: false },
  { nombre: "terminos", path: "/terminos", ready: false },
];

for (const ruta of RUTAS) {
  test(`@smoke carga ${ruta.nombre} (${ruta.path})`, async ({ page }) => {
    test.skip(!ruta.ready, `Ruta ${ruta.path} aún no creada (prompts 09/10).`);

    const guard = expectNoConsoleErrors(page);

    const response = await page.goto(ruta.path, { waitUntil: "load" });
    expect(response, `sin respuesta HTTP para ${ruta.path}`).not.toBeNull();
    expect(response!.ok(), `status ${response!.status()} en ${ruta.path}`).toBeTruthy();

    // Shell montado en el layout raíz: navbar + footer con copyright del año.
    await expect(
      page.getByRole("navigation", { name: "Navegación", exact: true }),
    ).toBeVisible();
    const year = new Date().getFullYear();
    await expect(page.getByText(new RegExp(`©\\s*${year}`))).toBeVisible();

    await setTheme(page, "dark");
    await shot(page, ruta.nombre, "desktop", "dark");

    guard.assertClean();
  });
}
