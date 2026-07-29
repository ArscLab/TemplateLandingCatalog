import { test, expect } from "@playwright/test";
import { getPayload, type Payload } from "payload";
import config from "@payload-config";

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

  test("@smoke editar hero.headline y publicar refleja '/'; revertido queda igual", async ({
    page,
  }) => {
    const heroAntes = await payload.findGlobal({ slug: "hero" });
    const headlineOriginal = heroAntes.headline;
    const headlineNuevo = `${headlineOriginal} — e2e ${Date.now()}`;

    try {
      await payload.updateGlobal({ slug: "hero", data: { headline: headlineNuevo } });
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1, name: headlineNuevo })).toBeVisible();
    } finally {
      await payload.updateGlobal({ slug: "hero", data: { headline: headlineOriginal } });
    }

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: headlineNuevo })).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1, name: headlineOriginal })).toBeVisible();
  });
});
