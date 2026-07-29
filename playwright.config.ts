import { defineConfig, devices } from "@playwright/test";

// e2e/forms.spec.ts verifica los leads vía Payload Local API (Fase 2, paso 12):
// necesita DATABASE_URI/PAYLOAD_SECRET en el proceso de Playwright, no sólo en
// el del `webServer` (que Next carga solo). `.env` no existe en CI (usa env vars
// reales), de ahí el try/catch.
try {
  process.loadEnvFile(".env");
} catch {
  // sin .env local (p.ej. CI): las env vars ya están en el proceso.
}

/**
 * Arnés de verificación E2E — Paso 07, cross-engine desde el paso 20.
 *
 * En el ciclo de desarrollo sólo corre Chromium (rápido, `PW_ENGINE=chromium`
 * o el default). El QA integral (paso 20) habilita los tres motores —Chromium,
 * Firefox y WebKit— para verificar paridad de foco, formatos Intl y fallbacks
 * de CSS (backdrop-blur, `:has`). Se pueden forzar con `PW_ENGINE`:
 *   PW_ENGINE=all      → los 3 motores
 *   PW_ENGINE=chromium → sólo Chromium (default en desarrollo)
 *
 * Los viewports NO se declaran como proyectos: los gestiona el helper
 * `shot()` / `setViewportSize()` en `e2e/helpers.ts`, un screenshot por
 * sección × breakpoint × tema.
 */
const ENGINE = process.env.PW_ENGINE ?? "chromium";
const CROSS = ENGINE === "all";
const ALL_PROJECTS = [
  { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  { name: "webkit", use: { ...devices["Desktop Safari"] } },
];
const projects = CROSS ? ALL_PROJECTS : ALL_PROJECTS.filter((p) => p.name === ENGINE);

/**
 * En cross-engine (paso 20) se corre contra un build de PRODUCCIÓN
 * (`next build && next start`), no contra `next dev`. Motivos: (1) las páginas
 * pre-renderizadas se sirven al instante — un solo `next dev` compilando
 * on-demand no aguanta 3 motores en paralelo y WebKit agota el `waitUntil:load`;
 * (2) prod no tiene HMR, así que desaparece el ruido de requests HMR abortados;
 * (3) es la superficie real que verá el revisor humano. El ciclo de desarrollo
 * (Chromium) sigue usando `next dev` para el hot-reload.
 */
const webServerCommand = CROSS ? "npm run build && npm run start" : "npm run dev";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // 1 reintento en CI y en el cross-engine (paso 20): correr 3 motores en
  // paralelo contra un solo servidor satura la máquina y produce flake de carga
  // puntual (p.ej. un click de overlay que no registra bajo contención) — NO
  // fallos reales del producto (verificados 5/5 en aislamiento). El reintento
  // no oculta nada: un test que sólo pasa al reintentar se reporta como flaky.
  retries: process.env.CI || CROSS ? 1 : 0,
  // Workers: en CI y en cross-engine (paso 20), 1. Correr los 3 motores
  // (chromium/firefox/webkit) en paralelo contra un solo `next start` satura la
  // RAM en máquinas modestas (8 GB) y el OOM killer mata el servidor a mitad de
  // la corrida (visto: `npm run start ... Killed: 9`). Con 1 worker sólo hay UN
  // navegador vivo a la vez (Playwright cierra el context anterior antes de
  // abrir el del siguiente motor), así el pico de memoria = 1 browser + server y
  // la corrida es determinista en cualquier hardware, a cambio de más duración
  // (aceptable para un gate). En desarrollo (Chromium) Playwright usa su default.
  ...(process.env.CI || CROSS ? { workers: 1 } : {}),
  reporter: process.env.CI ? "list" : [["list"], ["html", { open: "never" }]],
  outputDir: "test-results",

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },

  projects,

  webServer: {
    command: webServerCommand,
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    // El build de producción del cross-engine tarda; damos margen holgado.
    timeout: CROSS ? 300_000 : 120_000,
  },
});
