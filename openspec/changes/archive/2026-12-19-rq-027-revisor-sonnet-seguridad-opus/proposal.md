# Proposal

## Why

RQ-027 (#16). RQ-021 midió que Opus no supera en 15 % a Sonnet revisando código, y Diego decidió que Sonnet revise el código y Opus la seguridad. `/revisar-cambio` sigue fijando `model: opus`. Además, desde Claude Code 2.1.330, cuando Claude ejecuta una skill la sesión conserva su modelo, así que esa línea no garantiza quién revisa.

## What Changes

- La revisión de código corre en un subagente con contexto limpio y modelo Sonnet; la de seguridad, en otro con Opus. El modelo se pide al lanzar cada uno.
- `/revisar-cambio` deja de fijar `model:` en su frontmatter.
- «Defaults you can change» nombra los modelos revisores (código Sonnet, seguridad Opus).
- Decisión de Diego (2026-12-19): para la revisión de código basta el contexto limpio; un subagente del mismo modelo que implementó cuenta como independiente. La seguridad conserva la regla anterior: con el mismo modelo es «parcial».
- `docs/evaluacion-revisor.md` suma el análisis por modelo implementador (hecho después del estudio): en los 10 changes que implementó Sonnet, Sonnet halló 30 defectos Altos o Medios distintos y Opus 29. Corrige la premisa del issue #16, según la cual ese caso no se había medido.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `change-review`: independencia de la revisión de código, modelo por lente y lentes como subagentes.

## Impact

- `skills/revisar-cambio/SKILL.md`, `global/METODO.md`, `global/CLAUDE.md`, `skills/auditar-normas/SKILL.md` si lo requiere, `src/content.test.ts`, `docs/evaluacion-revisor.md`, `docs/metodologia.md`.
- Necesidades: integraciones (reglas y skills para agentes de código) y seguridad (agentes de código).
- La métrica «% de revisiones independientes» de `medir` subirá por el cambio de criterio, no porque cambie la práctica.
- Los demás agentes no cambian: usan sus propios modelos con el orden de independencia de siempre.
