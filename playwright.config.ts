import { defineConfig, devices } from "@playwright/test";

/**
 * Arnés de verificación E2E — Paso 07.
 *
 * En el ciclo de desarrollo sólo corre Chromium (rápido). Firefox y WebKit
 * quedan reservados para el QA integral (prompts 19/20), donde se habilitan
 * proyectos adicionales.
 *
 * Los viewports NO se declaran como proyectos: los gestiona el helper
 * `shot()` / `setViewportSize()` en `e2e/helpers.ts`, un screenshot por
 * sección × breakpoint × tema.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // En CI, un solo worker para determinismo; en local, Playwright usa el default.
  ...(process.env.CI ? { workers: 1 } : {}),
  reporter: process.env.CI ? "list" : [["list"], ["html", { open: "never" }]],
  outputDir: "test-results",

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
