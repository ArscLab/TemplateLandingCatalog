import { test, expect, type Page } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { expectNoConsoleErrors, setTheme, BREAKPOINTS } from "./helpers";

/**
 * FRM-01 (contacto, SEC-08) y FRM-02 (tasación, modal) end-to-end — paso 15.
 *
 * Los formularios envían por Server Action hasta un JSONL local + redirect a
 * /gracias. Aquí verificamos el happy path leyendo el archivo, además de los
 * caminos de error inline y del honeypot silencioso.
 *
 * El JSONL vive en `process.env.LEADS_FILE` (default data/leads.jsonl), el mismo
 * path que usa la Server Action del dev server. Como sólo esta suite escribe ese
 * archivo, corre en serie y lo truncamos antes de cada test.
 */
const LEADS_FILE = process.env.LEADS_FILE ?? "data/leads.jsonl";

type LeadRow = {
  form_type: "contacto" | "tasacion";
  nombre: string;
  telefono: string;
  email?: string;
  mensaje?: string;
  marcaAuto?: string;
  modeloAuto?: string;
  anioAuto?: number;
  kmAuto?: number;
  privacidad: boolean;
  createdAt: string;
  userAgent?: string;
};

function readLeads(): LeadRow[] {
  if (!existsSync(LEADS_FILE)) return [];
  return readFileSync(LEADS_FILE, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as LeadRow);
}

function truncateLeads() {
  mkdirSync(dirname(LEADS_FILE), { recursive: true });
  writeFileSync(LEADS_FILE, "", "utf8");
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

test.beforeEach(() => {
  truncateLeads();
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

  const leads = readLeads();
  expect(leads).toHaveLength(1);
  expect(leads[0]).toMatchObject({
    form_type: "contacto",
    nombre: "Juan Pérez",
    telefono: "11 2233 4455",
    email: "juan@correo.com",
    mensaje: "Hola, me interesa un auto del catálogo.",
    privacidad: true,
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
  expect(readLeads()).toHaveLength(0);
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
  expect(readLeads()).toHaveLength(0);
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

  const leads = readLeads();
  expect(leads).toHaveLength(1);
  expect(leads[0]).toMatchObject({
    form_type: "tasacion",
    nombre: "Ana López",
    telefono: "11 9876 5432",
    marcaAuto: "Toyota",
    modeloAuto: "Corolla",
    anioAuto: 2019,
    kmAuto: 50000,
    privacidad: true,
  });

  guard.assertClean();
});

test("screenshots FRM-01 idle/error en 3 breakpoints × 2 temas", async ({ page }) => {
  for (const tema of ["dark", "light"] as const) {
    for (const bp of BREAKPOINTS) {
      await page.setViewportSize({ width: bp.w, height: bp.h });
      await page.goto("/#contacto", { waitUntil: "load" });
      await setTheme(page, tema);

      const section = page.locator("#contacto");
      await section.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await section.screenshot({ path: `shots/contact-form-idle-${bp.name}-${tema}.png` });

      // Estado de error: submit vacío → errores inline.
      await section.getByRole("button", { name: "Enviar consulta" }).click();
      await expect(
        page.getByText("Ingresa tu nombre (mínimo 2 caracteres)."),
      ).toBeVisible();
      await section.screenshot({ path: `shots/contact-form-error-${bp.name}-${tema}.png` });
    }
  }
});
