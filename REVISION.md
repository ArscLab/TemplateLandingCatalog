# REVISION.md — Fase 1 terminada: este producto espera tu revisión

El orquestador terminó la **Fase 1 (frontend)** de `blueprint-1-sistema-para-autolotes-catalogo-visu` y detuvo el pipeline.
Nada de la Fase 2 (CMS/Payload/PostgreSQL) se construye hasta que apruebes.

## Cómo probarlo

```bash
cd /Users/mauricioperezgomez/Projects/AUTODEV/LandingsNodejs/landings/blueprint-1-sistema-para-autolotes-catalogo-visu
npm install        # si aún no lo hiciste
npm run dev        # http://localhost:3000
npm run test:e2e   # suite completa (screenshots en shots/)
```

## Cómo iterarlo (recomendado antes de aprobar)

Modificalo a mano o con Claude Code directamente en esta carpeta:

```bash
cd /Users/mauricioperezgomez/Projects/AUTODEV/LandingsNodejs/landings/blueprint-1-sistema-para-autolotes-catalogo-visu
claude   # sesión interactiva; el proyecto ya tiene CLAUDE.md + ARQUITECTURA.md + skills
```

Reglas para que la Fase 2 salga perfecta:

- Mantené TODO el contenido editable en `src/content/` (tipado). La Fase 2 convierte
  esos módulos en colecciones de Payload y sus valores en seeds **tal como estén al
  momento de aprobar** — tus mejoras de copy/estructura se heredan solas.
- No instales Payload ni crees `(payload)`/`src/collections/`: lo hace el pipeline.
- Respetá `ARQUITECTURA.md` (los validadores del orquestador siguen activos en Fase 2).
- Commiteá tus cambios (`git add -A && git commit -m "ajustes de revisión"`).

## Cuando estés satisfecho

```bash
cd /Users/mauricioperezgomez/Projects/AUTODEV/LandingsNodejs
python3 orchestrator.py --approve blueprint-1-sistema-para-autolotes-catalogo-visu
# o: ./bin/landings-pipeline approve blueprint-1-sistema-para-autolotes-catalogo-visu
```

El pipeline generará entonces: `code-digest.md` (radiografía del código FINAL, hecha
por Python sin gastar tokens) → `CDD.md` (diseño del CMS basado en ese código) →
secuencia de prompts de integración → build de la Fase 2 → producto completo con
Payload + PostgreSQL + Docker.
