Prompt 01/21 — Setup, versiones fijadas, git y CLAUDE.md base  [CAPACIDAD: ALTO]

CONTEXTO
- El proyecto YA tiene scaffold (src/app/(frontend), src/components/ui|blocks, src/lib, src/content, e2e/, shots/, ARQUITECTURA.md, CLAUDE.md semilla, .gitignore, .env.example). NO recrees esa estructura.
- Leé CLAUDE.md y ARQUITECTURA.md completos antes de tocar nada.
- Si existe graphify-out/, usá `graphify query "estructura del scaffold"` en vez de abrir archivos a ciegas.
- Skills de este paso: ninguna de UI (paso de infraestructura). Si alguna skill declarada no está instalada, registrá "SKILL FALTANTE: <nombre>" en CLAUDE.md §5.

PRECONDICIÓN
- Es el primer prompt: no hay smoke aún. Verificá que `node -v` ≥ 18.18 y que existe package.json (si no, `npm init -y` respetando el scaffold).

OBJETIVO
- Dejar el proyecto instalable y ejecutable con TODAS las dependencias y scripts fijados a versiones estables reales. No se construye UI todavía.

PASO A PASO
1. Verificá últimas versiones ESTABLES reales (NO betas/RC) y fijalas EXACTAS (sin ^ ni ~):
   npm view next version ; npm view react version ; npm view react-dom version ; npm view typescript version ; npm view tailwindcss version ; npm view framer-motion version ; npm view lucide-react version ; npm view zod version ; npm view @playwright/test version ; npm view @axe-core/playwright version ; npm view @lhci/cli version ; npm view eslint version ; npm view prettier version
2. Escribí package.json con esas versiones exactas en dependencies/devDependencies. Dependencies: next, react, react-dom, framer-motion, lucide-react, zod, clsx, tailwind-merge. devDependencies: typescript, @types/react, @types/node, @types/react-dom, tailwindcss, postcss, autoprefixer, eslint, eslint-config-next, prettier, @playwright/test, @axe-core/playwright, @lhci/cli.
3. Definí en package.json el bloque "scripts" EXACTO:
   "dev":"next dev", "build":"next build", "start":"next start",
   "lint":"next lint", "typecheck":"tsc --noEmit",
   "test:e2e":"playwright test", "test:e2e:smoke":"playwright test --grep @smoke",
   "test:a11y":"playwright test --grep @a11y", "test:lh":"lhci autorun",
   "check:content":"tsx scripts/check-content.ts", "check:tokens":"bash scripts/check-tokens.sh"
   (si `tsx` no está, agregalo a devDependencies fijado).
4. `npm install`. Si un peer falla, resolvé con la versión estable compatible y documentá la decisión.
5. Confirmá tsconfig.json en strict:true (más noUncheckedIndexedAccess:true, exactOptionalPropertyTypes:true si el scaffold no los trae) y paths "@/*":["./src/*"].
6. Creá src/lib/utils.ts con cn():
     import { clsx, type ClassValue } from "clsx"; import { twMerge } from "tailwind-merge";
     export function cn(...i: ClassValue[]) { return twMerge(clsx(i)); }
7. Verificá que `npm run dev` levanta en :3000 sin error (una page.tsx mínima si el scaffold no la trae, respetando (frontend)). `npm run typecheck` en cero.
8. Actualizá CLAUDE.md §3 (dependencias y versiones exactas en una tabla), §4 (convenciones de mapeo de IDs: SEC→blocks, CMP→ui, CNT→content, ver plantilla), §5 (decisión de versiones), §8 bitácora.
9. Configurá git: confirmá .gitignore incluye node_modules, .next, data/leads.jsonl, shots/*.png (excepto baseline si aplica), graphify-out/ si corresponde. Commit.

QUÉ NO HACER
- Lista blanca de archivos: package.json, tsconfig.json, src/lib/utils.ts, CLAUDE.md, (opcional) src/app/(frontend)/page.tsx placeholder.
- PROHIBIDO: instalar Payload, crear (payload) o src/collections, tocar bases de datos, usar betas/RC, agregar dependencias fuera de la lista, usar Google Fonts CDN.

CRITERIO DE ACEPTACIÓN (mecánico)
- `npm install` sin errores. `npm run dev` responde 200 en /. `npm run typecheck` → 0 errores.
- package.json con versiones exactas (sin ^/~) y los 12 scripts.
- CLAUDE.md actualizado. Commit hecho: `git commit -m "Step 001: setup-versiones-scripts"`.

RUNBOOK
- Peer dependency conflict → usá la major estable que pida Next; documentá en CLAUDE.md §5. No uses --force salvo último recurso documentado.
- `tsx` no encontrado en scripts → agregalo a devDependencies fijado y reinstalá.
- Puerto 3000 ocupado → `next dev -p 3001` solo para verificar; revertí.
- ANTI-THRASHING: máx 3 intentos por fallo; luego PENDIENTE CRÍTICO en CLAUDE.md y stop.

AUTOVALIDACIÓN Y CIERRE
- typecheck en cero, dev levanta. Completá CLAUDE.md (§3/§4/§5/§8). Commit con el mensaje exacto. Reporte breve honesto (versiones fijadas + cualquier PENDIENTE).
