import { test, expect, type Page } from "@playwright/test";
import { getPayload, type Payload } from "payload";
import config from "@payload-config";
import {
  expectNoConsoleErrors,
  setTheme,
  BREAKPOINTS,
  soloCapturaChromium,
  capturaEstable,
  ocultarHeaderSticky,
} from "./helpers";

/**
 * FRM-01 (contacto, SEC-08) y FRM-02 (tasación, modal) end-to-end — paso 15,
 * persistencia migrada a Payload en el paso 12 (Fase 2).
 *
 * Los formularios envían por Server Action hasta `payload.create` (colección
 * `leads`) + redirect a /gracias. Aquí verificamos el happy path leyendo la
 * colección vía Local API, además de los caminos de error inline y del
 * honeypot silencioso. Como sólo esta suite escribe en `leads`, corre en serie
 * y la vaciamos antes de cada test.
 */
let payload: Payload;

test.beforeAll(async () => {
  payload = await getPayload({ config });
});

async function readLeads() {
  const { docs } = await payload.find({
    collection: "leads",
    sort: "createdAt",
    limit: 100,
  });
  return docs;
}

async function truncateLeads() {
  await payload.delete({ collection: "leads", where: {} });
}

async function fillContacto(page: Page) {
  const form = page.locator("#contacto form").first();
  await form.getByLabel("Nombre").fill("Juan Pérez");
  await form.getByLabel("Teléfono").fill("11 2233 4455");
  await form.getByLabel("Email (opcional)").fill("juan@correo.com");
  await form
    .getByLabel("Mensaje")
    .fill("Hola, me interesa un auto del catálogo.");
  await form.getByLabel("Acepto la política de privacidad.").check();
  return form;
}

test.describe.configure({ mode: "serial" });

test.beforeEach(async () => {
  await truncateLeads();
});

test("@smoke FRM-01 contacto válido escribe lead y redirige a /gracias", async ({
  page,
}) => {
  const guard = expectNoConsoleErrors(page);
  await page.goto("/#contacto", { waitUntil: "load" });

  const form = await fillContacto(page);
  await form.getByRole("button", { name: "Enviar consulta" }).click();

  await page.waitForURL(/\/gracias/);
  await expect(
    page.getByRole("heading", { name: "¡Gracias por tu consulta!" }),
  ).toBeVisible();
  await expect(page.locator("[data-lead-tipo]")).toHaveAttribute(
    "data-lead-tipo",
    "contacto",
  );

  const leads = await readLeads();
  expect(leads).toHaveLength(1);
  expect(leads[0]).toMatchObject({
    formType: "contacto",
    nombre: "Juan Pérez",
    telefono: "11 2233 4455",
    email: "juan@correo.com",
    mensaje: "Hola, me interesa un auto del catálogo.",
    privacidad: true,
    status: "nuevo",
  });
  expect(typeof leads[0]!.createdAt).toBe("string");

  guard.assertClean();
});

test("@smoke FRM-01 contacto inválido muestra errores inline sin navegar", async ({
  page,
}) => {
  await page.goto("/#contacto", { waitUntil: "load" });

  // Nombre vacío (el resto también), submit sin native validation (noValidate).
  await page.locator("#contacto form").first().getByRole("button", {
    name: "Enviar consulta",
  }).click();

  await expect(
    page.getByText("Ingresa tu nombre (mínimo 2 caracteres)."),
  ).toBeVisible();
  expect(page.url()).not.toContain("/gracias");
  expect(await readLeads()).toHaveLength(0);
});

test("@smoke FRM-01 honeypot lleno: éxito silencioso sin escribir lead", async ({
  page,
}) => {
  await page.goto("/#contacto", { waitUntil: "load" });

  const form = await fillContacto(page);
  // Un bot rellena el campo trampa oculto (Playwright setea el value directo
  // porque el input está display:none y no es "fillable").
  await form
    .locator('input[name="website"]')
    .evaluate((el) => {
      (el as HTMLInputElement).value = "http://spam.example";
    });

  await form.getByRole("button", { name: "Enviar consulta" }).click();
  await page.waitForURL(/\/gracias/);

  // Silencioso: bot "logra" la página de gracias, pero no se persiste nada.
  expect(await readLeads()).toHaveLength(0);
});

test("@smoke FRM-02 tasación válida escribe lead y redirige a /gracias", async ({
  page,
}) => {
  const guard = expectNoConsoleErrors(page);
  await page.goto("/", { waitUntil: "load" });

  await page.getByRole("button", { name: "Vende tu auto" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();

  await dialog.getByLabel("Nombre").fill("Ana López");
  await dialog.getByLabel("Teléfono").fill("11 9876 5432");
  await dialog.getByLabel("Marca de tu auto").fill("Toyota");
  await dialog.getByLabel("Modelo").fill("Corolla");
  await dialog.getByLabel("Año").fill("2019");
  await dialog.getByLabel("Kilometraje").fill("50000");
  await dialog.getByLabel("Acepto la política de privacidad.").check();

  await dialog.getByRole("button", { name: "Quiero vender mi auto" }).click();

  await page.waitForURL(/\/gracias/);
  await expect(page.locator("[data-lead-tipo]")).toHaveAttribute(
    "data-lead-tipo",
    "tasacion",
  );

  const leads = await readLeads();
  expect(leads).toHaveLength(1);
  expect(leads[0]).toMatchObject({
    formType: "tasacion",
    nombre: "Ana López",
    telefono: "11 9876 5432",
    marcaAuto: "Toyota",
    modeloAuto: "Corolla",
    anioAuto: 2019,
    kmAuto: 50000,
    privacidad: true,
    status: "nuevo",
  });

  guard.assertClean();
});

test("screenshots FRM-01 idle/error en 3 breakpoints × 2 temas", async ({ page }) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const tema of ["dark", "light"] as const) {
    for (const bp of BREAKPOINTS) {
      await page.setViewportSize({ width: bp.w, height: bp.h });
      await page.goto("/#contacto", { waitUntil: "load" });
      await setTheme(page, tema);
      // El navbar sticky (backdrop-blur al scrollear + ícono del toggle) se
      // solapa sobre el tope de la sección y no es determinista; se captura aparte.
      await ocultarHeaderSticky(page);

      const section = page.locator("#contacto");
      await section.scrollIntoViewIfNeeded();
      await capturaEstable(page);
      await section.screenshot({ path: `shots/contact-form-idle-${bp.name}-${tema}.png` });

      // Estado de error: submit vacío → errores inline.
      await section.getByRole("button", { name: "Enviar consulta" }).click();
      await expect(
        page.getByText("Ingresa tu nombre (mínimo 2 caracteres)."),
      ).toBeVisible();
      // Los mensajes de error entran con un spring; reduced-motion los fija.
      await capturaEstable(page);
      await section.screenshot({ path: `shots/contact-form-error-${bp.name}-${tema}.png` });
    }
  }
});
