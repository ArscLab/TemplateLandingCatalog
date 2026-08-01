import { test, expect, type Page } from "@playwright/test";
import { loginAdmin } from "./helpers";

/**
 * Leads en el panel de admin — paso 15 (gate CMS de Fase 2).
 *
 * Cierra el ciclo público → admin: (1) un envío de ContactForm por el sitio
 * (Server Action → `payload.create`) aterriza como `lead` visible en la lista
 * de `/admin/collections/leads` con `status: nuevo`; (2) el botón "Exportar CSV"
 * de la lista dispara la descarga del endpoint protegido `/api/leads/export-csv`
 * y el archivo trae cabecera + al menos una fila.
 *
 * A diferencia de `forms.spec.ts` (que verifica la persistencia por Local API),
 * acá manejamos la UI real del panel. Cada test crea su propio lead por el
 * formulario, así no depende del orden ni de datos sembrados. Serie: los dos
 * tests comparten la sesión y la tabla `leads`.
 */
test.describe.configure({ mode: "serial" });

/** Envía un ContactForm válido con un nombre único y espera /gracias. */
async function submitContacto(page: Page, nombre: string) {
  await page.goto("/#contacto", { waitUntil: "load" });
  const form = page.locator("#contacto form").first();
  await form.getByLabel("Nombre").fill(nombre);
  await form.getByLabel("Teléfono").fill("11 2233 4455");
  await form.getByLabel("Email (opcional)").fill("qa-lead@correo.com");
  await form.getByLabel("Mensaje").fill("Consulta E2E de leads-admin.");
  await form.getByLabel("Acepto la política de privacidad.").check();
  await form.getByRole("button", { name: "Enviar consulta" }).click();
  await page.waitForURL(/\/gracias/);
  await expect(page.locator("[data-lead-tipo]")).toHaveAttribute(
    "data-lead-tipo",
    "contacto",
  );
}

test("ContactForm crea un lead visible en el admin con status nuevo", async ({
  page,
}) => {
  const nombre = `QA Lead Admin ${Date.now()}`;
  await submitContacto(page, nombre);

  await loginAdmin(page);
  // Orden explícito por fecha desc: nuestro lead recién creado queda en pág. 1.
  await page.goto("/admin/collections/leads?sort=-createdAt");

  // La lista de Payload es client-side: la tabla monta tras el fetch (y el
  // primer compile de la ruta en dev puede tardar) → esperamos la fila por su
  // nombre único con margen holgado. El nombre único garantiza que es NUESTRO
  // lead; formType se muestra como "Contacto" (label del select) → match
  // case-insensitive.
  const fila = page.getByRole("row", { name: new RegExp(nombre) });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  await expect(fila).toContainText(/contacto/i);
  await expect(fila).toContainText(/nuevo/i);
});

test("el botón Exportar CSV de la lista descarga un archivo con filas", async ({
  page,
}) => {
  // Garantizamos ≥1 lead al momento de exportar creando uno propio.
  await submitContacto(page, `QA Lead CSV ${Date.now()}`);

  await loginAdmin(page);
  await page.goto("/admin/collections/leads");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page
      .getByRole("button", { name: /Exportar CSV/i })
      .first()
      .click(),
  ]);

  expect(download.suggestedFilename()).toMatch(/^leads-.*\.csv$/);

  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  const csv = Buffer.concat(chunks).toString("utf8");

  const lineas = csv.split(/\r\n|\n/).filter((l) => l.trim().length > 0);
  // Cabecera + al menos una fila de datos.
  expect(lineas.length).toBeGreaterThan(1);
  expect(lineas[0]).toContain("formType");
  expect(csv).toMatch(/contacto/i);
});
