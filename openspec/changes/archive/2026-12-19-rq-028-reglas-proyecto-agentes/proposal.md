Tipo: metodología o contenido

# Proposal

## Why

RQ-028 (#19): el método promete que cualquier agente retoma un change, pero `/nuevo-proyecto` deja las reglas del proyecto en `CLAUDE.md` e inicia OpenSpec solo para Claude Code. Codex lee `AGENTS.md`: no ve las reglas del proyecto ni tiene los pasos de OpenSpec.

## What Changes

- Las reglas de un proyecto nuevo viven en `AGENTS.md`; su `CLAUDE.md` solo lo importa (`@AGENTS.md`) y puede sumar lo propio de Claude Code.
- El `AGENTS.md` generado no usa rutas de un agente en particular (`~/.claude/…`).
- `/nuevo-proyecto` inicia OpenSpec para Claude Code y Codex (`--tools claude,codex`).
- El método y las skills que leen «el `CLAUDE.md` del proyecto» leen sus reglas en `AGENTS.md` y `CLAUDE.md`. Un proyecto que solo tiene `CLAUDE.md` sigue valiendo.
- Este repositorio pasa a `AGENTS.md`.
- `GUIA.md` dice cómo pasar un proyecto existente. No se migra ninguno en este change.

## Capabilities

### New Capabilities
- `project-rules`: dónde viven las reglas de un proyecto para que las lean todos los agentes.

### Modified Capabilities
- `change-types`: el tipo del proyecto se declara en sus reglas, no necesariamente en `CLAUDE.md`.

## Impact

- `skills/nuevo-proyecto/` (skill y plantillas), `global/METODO.md`, las skills que leen las reglas del proyecto, `GUIA.md`, `standards/README.md`, `docs/metodologia.md`, `src/content.test.ts`, y en este repositorio `AGENTS.md`, `CLAUDE.md` y `.agents/skills/`.
- Sin cambios en el instalador. Necesidades: entrega e integraciones (reglas y skills para agentes de código).
