import { test, expect, type Page } from "@playwright/test";
import { setTheme, shot, BREAKPOINTS, soloCapturaChromium } from "./helpers";

/**
 * SEO/OG/JSON-LD/sitemap/robots/analítica — paso 018.
 *
 * Cubre metas por ruta (título/descripción/canonical/noindex), JSON-LD
 * estructurado (AutoDealer en home, Vehicle+Offer en detalle con
 * disponibilidad por estado), OG por código (next/og, 200 + png), sitemap/
 * robots generados, y los 6 eventos de conversión.
 *
 * `trackEvent` (src/lib/analytics.ts) sólo empuja a `window.dataLayer` cuando
 * `ANALYTICS_ID` está seteado — y esa var, al no llevar prefijo NEXT_PUBLIC_,
 * SIEMPRE resuelve a `undefined` en el bundle de cliente (por diseño: Fase 1
 * no manda nada a un proveedor externo). Por eso `trackEvent` también emite un
 * `CustomEvent("trackEvent")` en `window`, incondicional y sin red: es el punto
 * de intercepción que usan estos tests (`interceptTrackEvents` + `trackedEvents`).
 */

type JsonLd = Record<string, unknown>;

async function readJsonLd(page: Page): Promise<JsonLd[]> {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  return raw.map((t) => JSON.parse(t) as JsonLd);
}

type TrackedEvent = { name: string; payload: Record<string, unknown> };

/** Debe llamarse ANTES de `page.goto`: registra el listener en cada documento nuevo. */
async function interceptTrackEvents(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __trackedEvents: TrackedEvent[] };
    w.__trackedEvents = [];
    window.addEventListener("trackEvent", ((e: CustomEvent<TrackedEvent>) => {
      w.__trackedEvents.push(e.detail);
    }) as EventListener);
  });
}

async function trackedEvents(page: Page): Promise<TrackedEvent[]> {
  return page.evaluate(
    () => (window as unknown as { __trackedEvents?: TrackedEvent[] }).__trackedEvents ?? [],
  );
}

/** Para eventos disparados por un `useEffect` al montar (vehiculo_view,
 * lead_submit): tras `waitUntil:"load"` el bundle de cliente puede no haber
 * hidratado todavía, así que hay que esperar a que aparezca (no leer una sola
 * vez) en lugar de asumir que ya está. */
async function waitForTrackedEvent(page: Page, name: string): Promise<TrackedEvent | undefined> {
  await page.waitForFunction((eventName) => {
    const w = window as unknown as { __trackedEvents?: { name: string }[] };
    return w.__trackedEvents?.some((e) => e.name === eventName) ?? false;
  }, name);
  return (await trackedEvents(page)).find((e) => e.name === name);
}

const SLUGS_TODOS = [
  "toyota-corolla-2021",
  "volkswagen-golf-2020",
  "chevrolet-onix-2022",
  "ford-ranger-2019",
  "honda-civic-2021",
  "nissan-kicks-2022",
  "renault-duster-2020",
  "hyundai-tucson-2021",
  "toyota-hilux-2018",
  "volkswagen-vento-2019",
  "ford-focus-2018",
  "chevrolet-cruze-2020",
];

test.describe("@smoke metas por ruta", () => {
  const RUTAS: { path: string; titulo: string; desc?: string }[] = [
    {
      path: "/",
      titulo: "Vértice Automotores — Autos usados verificados",
      desc: "Catálogo de autos usados seleccionados y verificados. Filtra por marca, año y precio, y consulta por WhatsApp al instante.",
    },
    {
      path: "/vehiculos",
      titulo: "Catálogo de autos usados — Vértice Automotores",
      desc: "Explora todos nuestros autos usados verificados. Filtra por marca, precio, año, transmisión y estado.",
    },
    {
      path: "/vehiculos/toyota-corolla-2021",
      titulo: "Corolla XEI 2021 — Vértice Automotores",
      desc: "Corolla XEI 2021, 42,000 km, Automática. Verificado por Vértice Automotores. Consulta por WhatsApp.",
    },
    {
      path: "/privacidad",
      titulo: "Política de privacidad — Vértice Automotores",
    },
    {
      path: "/terminos",
      titulo: "Términos y condiciones — Vértice Automotores",
    },
  ];

  for (const ruta of RUTAS) {
    test(`título/descripción/canonical — ${ruta.path}`, async ({ page }) => {
      await page.goto(ruta.path, { waitUntil: "load" });
      await expect(page).toHaveTitle(ruta.titulo);

      if (ruta.desc) {
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          "content",
          ruta.desc,
        );
      }

      const href = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(href).toBeTruthy();
      const canonicalPath = new URL(href!).pathname;
      expect(canonicalPath).toBe(ruta.path === "/" ? "/" : ruta.path);
    });
  }

  test("/gracias — título, descripción y noindex", async ({ page }) => {
    await page.goto("/gracias?tipo=contacto", { waitUntil: "load" });
    await expect(page).toHaveTitle("Gracias — Vértice Automotores");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Confirmación de consulta.",
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  });
});

test.describe("JSON-LD", () => {
  test("home — AutoDealer", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    const blocks = await readJsonLd(page);
    const dealer = blocks.find((b) => b["@type"] === "AutoDealer");
    expect(dealer).toBeTruthy();
    expect(dealer).toMatchObject({
      "@context": "https://schema.org",
      name: "Vértice Automotores",
      address: "Av. Reforma 1234, Ciudad de México",
    });
  });

  const CASOS: { slug: string; estado: string; precio: number; availability: string }[] = [
    {
      slug: "toyota-corolla-2021",
      estado: "disponible",
      precio: 289000,
      availability: "https://schema.org/InStock",
    },
    {
      slug: "ford-ranger-2019",
      estado: "reservado",
      precio: 520000,
      availability: "https://schema.org/LimitedAvailability",
    },
    {
      slug: "hyundai-tucson-2021",
      estado: "vendido",
      precio: 410000,
      availability: "https://schema.org/SoldOut",
    },
  ];

  for (const caso of CASOS) {
    test(`detalle (${caso.estado}) — Vehicle+Offer`, async ({ page }) => {
      await page.goto(`/vehiculos/${caso.slug}`, { waitUntil: "load" });
      const blocks = await readJsonLd(page);
      const vehicle = blocks.find((b) => b["@type"] === "Vehicle");
      expect(vehicle).toBeTruthy();
      expect(vehicle).toMatchObject({
        "@context": "https://schema.org",
        offers: {
          "@type": "Offer",
          price: caso.precio,
          priceCurrency: "MXN",
          availability: caso.availability,
        },
      });
    });
  }
});

test.describe("@smoke OG por código (next/og)", () => {
  test("home — imagen OG responde 200 png", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    const url = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(url).toBeTruthy();
    const res = await page.request.get(url!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  });

  test("detalle — imagen OG responde 200 png", async ({ page }) => {
    await page.goto("/vehiculos/toyota-corolla-2021", { waitUntil: "load" });
    const url = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(url).toBeTruthy();
    const res = await page.request.get(url!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  });
});

test.describe("@smoke sitemap.xml / robots.txt", () => {
  test("sitemap incluye rutas estáticas y todos los slugs", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const body = await res.text();

    for (const ruta of ["/vehiculos<", "/privacidad<", "/terminos<"]) {
      expect(body).toContain(ruta);
    }
    for (const slug of SLUGS_TODOS) {
      expect(body).toContain(`/vehiculos/${slug}<`);
    }
    expect(body).not.toContain("/gracias<");
  });

  test("robots permite todo salvo /gracias y referencia el sitemap", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toMatch(/Disallow:\s*\/gracias/);
    expect(body).toMatch(/Sitemap:\s*http.*\/sitemap\.xml/);
  });
});

test.describe("@smoke eventos de conversión", () => {
  test("search_submit — QuickSearch", async ({ page }) => {
    await interceptTrackEvents(page);
    await page.goto("/", { waitUntil: "load" });
    const form = page.getByRole("form", { name: "Buscar" });
    await form.getByLabel("Marca").selectOption("toyota");
    await form.getByLabel("Año").selectOption("2020-2021");
    await form.getByRole("button", { name: "Buscar" }).click();
    await page.waitForURL(/\/vehiculos\?/);

    const evt = (await trackedEvents(page)).find((e) => e.name === "search_submit");
    expect(evt?.payload).toMatchObject({ marca: "toyota", anio: "2020-2021" });
  });

  test("filter_apply — FilterSidebar", async ({ page }) => {
    await interceptTrackEvents(page);
    await page.goto("/vehiculos", { waitUntil: "load" });
    await page.getByRole("checkbox", { name: "Toyota" }).click();
    await page.waitForURL(/marca=toyota/);

    const evt = (await trackedEvents(page)).find((e) => e.name === "filter_apply");
    expect(evt?.payload).toMatchObject({ filtro: "marca" });
  });

  test("vehiculo_view y whatsapp_vehiculo_click — detalle", async ({ page }) => {
    // El CTA abre wa.me en una pestaña nueva (target="_blank"); en el sandbox
    // de test no hay salida a internet, así que se aborta esa navegación para
    // no colgar el test — el evento ya se disparó de forma síncrona en el
    // onClick de la página original, antes de que el navegador abra la pestaña.
    await page.context().route(/wa\.me/, (route) => route.abort());
    await interceptTrackEvents(page);

    await page.goto("/vehiculos/toyota-corolla-2021", { waitUntil: "load" });

    const view = await waitForTrackedEvent(page, "vehiculo_view");
    expect(view?.payload).toMatchObject({ vehiculoId: "v-001", modelo: "Corolla XEI" });

    await page.getByRole("link", { name: /Consultar por este vehículo/ }).click();

    const click = (await trackedEvents(page)).find((e) => e.name === "whatsapp_vehiculo_click");
    expect(click?.payload).toMatchObject({
      vehiculoId: "v-001",
      modelo: "Corolla XEI",
      origen: "inline",
    });
  });

  test("lead_submit — LeadTracker en /gracias", async ({ page }) => {
    await interceptTrackEvents(page);
    await page.goto("/gracias?tipo=tasacion", { waitUntil: "load" });
    const evt = await waitForTrackedEvent(page, "lead_submit");
    expect(evt?.payload).toMatchObject({ form_type: "tasacion" });
  });

  test("theme_toggle — ThemeToggle", async ({ page }) => {
    await interceptTrackEvents(page);
    await page.goto("/", { waitUntil: "load" });
    await page.getByRole("button", { name: "Cambiar tema" }).click();

    const evt = (await trackedEvents(page)).find((e) => e.name === "theme_toggle");
    expect(evt?.payload).toMatchObject({ tema: expect.stringMatching(/^(dark|light)$/) });
  });
});

test("@smoke screenshots de legales en 3 breakpoints × 2 temas", async ({ page }) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  test.slow(); // mismo motivo que qa-gate: reload × bp × tema + capturas bajo 3 workers
  const RUTAS = [
    { nombre: "privacidad", path: "/privacidad" },
    { nombre: "terminos", path: "/terminos" },
  ];

  for (const tema of ["dark", "light"] as const) {
    for (const ruta of RUTAS) {
      await page.goto(ruta.path, { waitUntil: "load" });
      await setTheme(page, tema);
      for (const bp of BREAKPOINTS) {
        await shot(page, ruta.nombre, bp.name, tema);
      }
    }
  }
});

test("@smoke screenshots de 404 en 3 breakpoints × 2 temas", async ({ page }) => {
  soloCapturaChromium();
  // reduced-motion ANTES del primer goto: Counter (ANM-10) y Reveal leen
  // useReducedMotion() al MONTAR, por lo que deben nacer en reduced-motion
  // pintar su estado FINAL (no una frame intermedia del rAF) → captura determinista.
  await page.emulateMedia({ reducedMotion: "reduce" });
  test.slow();
  // `notFound()` renderiza vía el HTTPAccessFallbackBoundary de Next: el
  // script anti-FOUC no corre ahí en el reconciliado client-side (límite
  // documentado en layout.tsx), así que `data-theme` puede no fijarse — la
  // captura usa `:root` (fallback dark de tokens.css) en vez del `setTheme`
  // estricto que asertaría el atributo.
  for (const tema of ["dark", "light"] as const) {
    await page.addInitScript((t) => {
      try {
        window.localStorage.setItem("theme", t);
      } catch {
        /* storage no disponible */
      }
    }, tema);
    await page.goto("/vehiculos/inexistente-2099", { waitUntil: "load" });
    for (const bp of BREAKPOINTS) {
      await shot(page, "404", bp.name, tema);
    }
  }
});
