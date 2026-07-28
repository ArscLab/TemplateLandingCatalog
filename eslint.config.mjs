// ESLint flat config (ESLint 10).
//
// Next 16 eliminó `next lint`, así que el linting corre con el CLI de ESLint
// directamente. `typescript-eslint` (que empaqueta `eslint-config-next`) todavía
// NO soporta TypeScript 7.0 y aborta al cargar, por lo que aquí NO se usa: en su
// lugar parseamos TS/TSX con el parser Babel de Next (`eslint-config-next/parser`,
// TS+JSX-aware, independiente de la versión del compilador de TS) y aplicamos las
// reglas de Next (`core-web-vitals`) + las reglas clásicas de `react-hooks`
// (rules-of-hooks / exhaustive-deps). Cero dependencias nuevas.
import nextPlugin from "@next/eslint-plugin-next";
import reactHooks from "eslint-plugin-react-hooks";
import nextParser from "eslint-config-next/parser";
import globals from "globals";

// El parser Babel de Next devuelve un `scopeManager` con la API antigua de
// eslint-scope; ESLint 10 espera `scopeManager.addGlobals`. Lo descartamos para
// que ESLint construya su propio scope manager (suficiente para las reglas de
// Next core-web-vitals y react-hooks que usamos).
const tsxParser = {
  meta: nextParser.meta,
  parseForESLint(code, options) {
    const result = nextParser.parseForESLint(code, options);
    delete result.scopeManager;
    return result;
  },
};

export default [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "next-env.d.ts",
      "tsconfig.tsbuildinfo",
      "playwright-report/**",
      "test-results/**",
      "shots/**",
      "src/payload-types.ts",
    ],
  },
  {
    files: ["**/*.{js,mjs,ts,tsx}"],
    plugins: {
      "react-hooks": reactHooks,
    },
    languageOptions: {
      parser: tsxParser,
      parserOptions: {
        sourceType: "module",
        ecmaFeatures: { jsx: true },
        requireConfigFile: false,
        babelOptions: {
          presets: ["next/babel"],
        },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  nextPlugin.configs["core-web-vitals"],
];
