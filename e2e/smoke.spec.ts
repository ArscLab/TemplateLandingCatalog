import { test, expect } from "@playwright/test";
import { expectNoConsoleErrors, setTheme, shot } from "./helpers";

/**
 * @smoke — humo de carga: cada ruta responde OK, sin errores de consola ni
 * requests fallidas, y deja un screenshot desktop/dark como evidencia. Cada
 * ruta declara un `texto` clave (TXT del guion) que debe estar visible.
 *
 * Todas las rutas quedan `ready` desde el paso 10 (catálogo, detalle y
 * páginas auxiliares completas).
 */
const RUTAS: { nombre: string; path: string; ready: boolean; texto: string | RegExp }[] = [
  { nombre: "home", path: "/", ready: true, texto: "Encuentra tu próximo auto con total confianza" },
  { nombre: "vehiculos", path: "/vehiculos", ready: true, texto: "Catálogo de vehículos" }, // TXT-090
  {
    nombre: "detalle",
    path: "/vehiculos/toyota-corolla-2021",
    ready: true,
    texto: "Corolla XEI 2021",
  },
  { nombre: "gracias", path: "/gracias", ready: true, texto: "¡Gracias por tu consulta!" }, // TXT-107
  { nombre: "privacidad", path: "/privacidad", ready: true, texto: "Política de Privacidad" }, // TXT-150
  { nombre: "terminos", path: "/terminos", ready: true, texto: "Términos y Condiciones" }, // TXT-152
];

for (const ruta of RUTAS) {
  test(`@smoke carga ${ruta.nombre} (${ruta.path})`, async ({ page }) => {
    test.skip(!ruta.ready, `Ruta ${ruta.path} aún no creada.`);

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

    await expect(page.getByText(ruta.texto, { exact: false }).first()).toBeVisible();

    await setTheme(page, "dark");
    await shot(page, ruta.nombre, "desktop", "dark");

    guard.assertClean();
  });
}

test("@smoke slug de vehículo inexistente responde 404", async ({ page }) => {
  // Sin guard de consola: una respuesta 404 real siempre deja un
  // "Failed to load resource: 404" de navegación — no es un error de la app.
  const response = await page.goto("/vehiculos/este-slug-no-existe", { waitUntil: "load" });
  expect(response, "sin respuesta HTTP").not.toBeNull();
  expect(response!.status()).toBe(404);
  await expect(page.getByText("Página no encontrada")).toBeVisible(); // TXT-105
  await expect(page.getByRole("link", { name: "Volver al inicio" })).toBeVisible(); // TXT-100b
});

test("@smoke /vehiculos?estado=disponible filtra por URL (server-render)", async ({ page }) => {
  const guard = expectNoConsoleErrors(page);

  await page.goto("/vehiculos", { waitUntil: "load" });
  const totalTexto = await page.getByText(/vehículos disponibles/).first().textContent();
  const total = Number(totalTexto?.match(/\d+/)?.[0]);
  expect(total).toBeGreaterThan(0);

  const response = await page.goto("/vehiculos?estado=disponible", { waitUntil: "load" });
  expect(response!.ok()).toBeTruthy();
  const filtradoTexto = await page.getByText(/vehículos disponibles/).first().textContent();
  const filtrado = Number(filtradoTexto?.match(/\d+/)?.[0]);

  expect(filtrado).toBeGreaterThan(0);
  expect(filtrado).toBeLessThan(total);

  // El contador coincide con las cards realmente renderizadas.
  const cards = page.locator('a[href^="/vehiculos/"]');
  expect(await cards.count()).toBe(filtrado);

  guard.assertClean();
});
