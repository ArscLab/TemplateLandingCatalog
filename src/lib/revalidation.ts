import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

export type RevalidateTarget = { path: string; type?: "layout" | "page" };

/* `revalidatePath` sólo funciona dentro del ciclo de vida de una request de
   Next (admin/API route). `npm run seed` (tsx standalone), `e2e/*.spec.ts`
   (Playwright llama a la Local API directo desde su propio proceso Node) y
   `payload generate:types` importan este mismo `payload.config.ts` fuera de
   ese contexto y disparan estos hooks igual — ahí el `import("next/cache")`
   dinámico puede no resolver (runtime ESM sin el loader de Next) o
   `revalidatePath` tira "Invariant: static generation store missing". Ambos
   fallos se capturan y loguean en vez de reventar el proceso; dentro de Next
   (dev/prod) nunca entra a ninguno de los dos catch. */
async function runRevalidatePaths(targets: RevalidateTarget[]): Promise<void> {
  let revalidatePath: (path: string, type?: "layout" | "page") => void;
  try {
    ({ revalidatePath } = await import("next/cache"));
  } catch {
    console.warn("[revalidation] next/cache no disponible en este contexto — omitido.");
    return;
  }
  for (const target of targets) {
    try {
      revalidatePath(target.path, target.type);
    } catch {
      console.warn(`[revalidation] omitido fuera de contexto de request: ${target.path}`);
    }
  }
}

function isPublished(doc: { _status?: string | null }): boolean {
  // Colecciones sin `versions.drafts` (p.ej. marcas) no tienen `_status`: no
  // hay concepto de borrador, así que siempre se consideran publicadas.
  return !doc._status || doc._status === "published";
}

/** Hook `afterChange` de colección: revalida solo cuando el doc queda publicado. */
export function revalidateOnPublish(targets: RevalidateTarget[]): CollectionAfterChangeHook {
  return async ({ doc }) => {
    if (isPublished(doc)) await runRevalidatePaths(targets);
    return doc;
  };
}

/** Hook `afterDelete` de colección: revalida siempre (el doc borrado deja de existir). */
export function revalidateOnDelete(targets: RevalidateTarget[]): CollectionAfterDeleteHook {
  return async ({ doc }) => {
    await runRevalidatePaths(targets);
    return doc;
  };
}

/** Hook `afterChange` de global: los globals de este proyecto no tienen drafts, así que siempre revalida. */
export function revalidateGlobalOnChange(targets: RevalidateTarget[]): GlobalAfterChangeHook {
  return async ({ doc }) => {
    await runRevalidatePaths(targets);
    return doc;
  };
}
