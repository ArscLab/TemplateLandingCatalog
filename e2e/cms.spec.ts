import { test, expect, type Page } from "@playwright/test";
import { getPayload, type Payload } from "payload";
import config from "@payload-config";
import { loginAdmin } from "./helpers";

/**
 * Verifica el reflejo de un headline en `/` con RECARGA por reintento. Bajo el
 * Docker de producción `/` es estático con ISR (revalidate=300); tras un
 * `revalidatePath('/')` on-demand la PRIMERA request puede aún servir el HTML
 * viejo (stale-while-revalidate) y recién la siguiente trae el fresco. Un solo
 * `goto` re-consulta un DOM ya fijo y no absorbe esa consistencia eventual; por
 * eso re-navegamos hasta que el reflejo se asienta. NO afloja el assert: el
 * estado final exigido es idéntico (headline visible / el otro ausente).
 */
async function esperarHeadlineEnHome(
  page: Page,
  { visible, ausente }: { visible: string; ausente?: string },
) {
  await expect(async () => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: visible })).toBeVisible({
      timeout: 2_000,
    });
    if (ausente) {
      await expect(page.getByRole("heading", { level: 1, name: ausente })).toHaveCount(0);
    }
  }).toPass({ timeout: 15_000 });
}

/**
 * Revalidación (ISR + on-demand) y draft/published — paso 13.
 *
 * Igual que `forms.spec.ts`, opera contra Payload por Local API (no hay login
 * helper de admin todavía — llega en el paso 15) y verifica el efecto
 * observable en las rutas públicas. Serial: comparte un vehículo de prueba
 * entre los dos primeros tests y muta el global `hero` (se revierte siempre
 * en `finally`/segundo test).
 */
let payload: Payload;

test.beforeAll(async () => {
  payload = await getPayload({ config });
});

test.describe.configure({ mode: "serial" });

test.describe("CMS — draft/published y revalidación", () => {
  test("@smoke vehículo en draft está ausente de /vehiculos; publicado, presente", async ({
    page,
  }) => {
    const { docs: marcas } = await payload.find({ collection: "marcas", limit: 1 });
    const marca = marcas[0];
    if (!marca) throw new Error("se necesita al menos una marca sembrada");

    const modeloTest = `ModeloE2E${Date.now()}`;
    const creado = await payload.create({
      collection: "vehiculos",
      draft: true,
      data: {
        codigo: `e2e-${Date.now()}`,
        slug: `e2e-draft-${Date.now()}`,
        marca: marca.id,
        modelo: modeloTest,
        anio: 2024,
        precio: 10000,
        kilometraje: 1000,
        transmision: "manual",
        estado: "disponible",
        combustible: "nafta",
        descripcion: "Vehículo de prueba (e2e/cms.spec.ts) — draft/published.",
        galeria: [
          { seed: "e2e-cms", carroceria: "sedan", color: "#1F6FEB", alt: "Foto de prueba e2e" },
        ],
        destacado: false,
        fechaPublicado: new Date().toISOString(),
      },
    });

    try {
      // 1) draft -> ausente del catálogo público.
      await page.goto("/vehiculos");
      await expect(page.getByRole("link", { name: new RegExp(modeloTest) })).toHaveCount(0);

      // 2) publicar -> presente tras la revalidación on-demand del hook afterChange.
      // `draft: false` por sí solo no alcanza: sin `_status` explícito en `data`,
      // Payload conserva el `_status` previo (confirmado en la Local API) —
      // hay que pedir el publish con `data: { _status: "published" }`.
      await payload.update({
        collection: "vehiculos",
        id: creado.id,
        draft: false,
        data: { _status: "published" },
      });
      await page.goto("/vehiculos");
      await expect(page.getByRole("link", { name: new RegExp(modeloTest) })).toBeVisible();
    } finally {
      await payload.delete({ collection: "vehiculos", id: creado.id });
    }
  });

  test("@smoke editar hero.headline vía API del panel refleja '/'; revertido queda igual", async ({
    page,
  }) => {
    // Contra el Docker de PRODUCCIÓN, `/` es estático con ISR (revalidate=300) y
    // sólo se revalida on-demand DENTRO del proceso de la app: el hook
    // afterChange de `hero` llama a `revalidatePath('/')`. Una mutación por Local
    // API desde el proceso de Playwright NO revalida el caché del contenedor
    // (revalidatePath tira "static generation store missing" fuera de una
    // request de Next y se ignora — ver src/lib/revalidation.ts). Por eso el
    // edit programático va por la REST API del panel (autenticada) → corre en el
    // proceso de la app → revalida `/` de verdad. Los asserts no cambian; sólo el
    // mecanismo de mutación (bajo `next dev`, sin caché, la Local API bastaba).
    const heroAntes = await payload.findGlobal({ slug: "hero" });
    const headlineOriginal = heroAntes.headline;
    const headlineNuevo = `${headlineOriginal} — e2e ${Date.now()}`;

    const login = await page.request.post("/api/users/login", {
      data: {
        email: process.env.PAYLOAD_ADMIN_EMAIL,
        password: process.env.PAYLOAD_ADMIN_PASSWORD,
      },
    });
    expect(login.ok()).toBeTruthy();
    const { token } = await login.json();
    const setHeadline = (headline: string) =>
      page.request.post("/api/globals/hero", {
        headers: { Authorization: `JWT ${token}` },
        data: { headline },
      });

    try {
      expect((await setHeadline(headlineNuevo)).ok()).toBeTruthy();
      await esperarHeadlineEnHome(page, { visible: headlineNuevo });
    } finally {
      await setHeadline(headlineOriginal);
    }

    await esperarHeadlineEnHome(page, { visible: headlineOriginal, ausente: headlineNuevo });
  });

  test("login admin → editar hero.headline en el panel → publicar → reflejar en '/' → revertir", async ({
    page,
  }) => {
    // Guarda de seguridad: siempre restauramos el headline original vía Local API,
    // aunque el flujo del panel falle a mitad de camino.
    const heroAntes = await payload.findGlobal({ slug: "hero" });
    const headlineOriginal = heroAntes.headline;
    const headlineNuevo = `QA HEADLINE ${Date.now()}`;

    try {
      await loginAdmin(page);
      await page.goto("/admin/globals/hero");

      const headlineInput = page.locator("#field-headline");
      // Timeout holgado (igual que leads-admin.spec.ts): la vista del global es
      // client-side y su primer compile bajo `next dev` puede tardar; el assert
      // no se afloja (el valor sigue siendo el original), sólo se le da margen.
      await expect(headlineInput).toHaveValue(headlineOriginal, { timeout: 20_000 });
      await headlineInput.fill(headlineNuevo);

      // El global `hero` no tiene drafts → el botón es "Guardar cambios" (es).
      // Aceptamos también "Publicar" por si una versión futura habilita drafts.
      await page
        .getByRole("button", { name: /Guardar cambios|Publicar cambios|Publicar|Guardar/i })
        .first()
        .click();
      // Toast de confirmación de Payload ("Actualizado con éxito" / "guardado").
      await expect(page.getByText(/con éxito|actualizad|guardad/i).first()).toBeVisible();

      // Reflejo en el sitio público tras la revalidación on-demand del afterChange.
      await esperarHeadlineEnHome(page, { visible: headlineNuevo });

      // Revertir por el mismo panel (no por Local API): cierra el ciclo completo.
      await page.goto("/admin/globals/hero");
      await page.locator("#field-headline").fill(headlineOriginal);
      await page
        .getByRole("button", { name: /Guardar cambios|Publicar cambios|Publicar|Guardar/i })
        .first()
        .click();
      await expect(page.getByText(/con éxito|actualizad|guardad/i).first()).toBeVisible();

      await esperarHeadlineEnHome(page, { visible: headlineOriginal, ausente: headlineNuevo });
    } finally {
      await payload.updateGlobal({ slug: "hero", data: { headline: headlineOriginal } });
    }
  });
});
