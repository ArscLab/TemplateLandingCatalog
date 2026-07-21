/**
 * Lighthouse CI — budgets del LDD §10.
 *
 * Corre en los prompts de QA (19/21) contra un build de producción
 * (`next build` + `next start`), NO en el ciclo de desarrollo. Las rutas de
 * catálogo/detalle se agregan a `url` a medida que existan.
 */
module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm run start",
      startServerReadyPattern: "Ready|started server|Local:",
      url: ["http://localhost:3000/"],
      numberOfRuns: 3,
      settings: { preset: "desktop" },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci",
    },
  },
};
