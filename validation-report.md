# Reporte de validadores del orquestador

❌ 1 violación(es) detectada(s) (fase: frontend). El paso se reintenta hasta que este reporte quede en verde.

- [dangerously-sin-sanitizar] `src/app/(frontend)/layout.tsx:25` → `dangerouslySetInnerHTML` — sanitizá con DOMPurify (o equivalente) en este mismo módulo antes de renderizar HTML

Reglas completas en `ARQUITECTURA.md`. Corré `npm run check:tokens` localmente antes de reportar el paso como terminado.