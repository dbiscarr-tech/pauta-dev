# Proposal

## Why

RQ-072 (#125): el método dice que el agente sube su rama y abre el PR sin preguntar, pero el hook de Claude Code pide confirmación para todo `gh` que escribe. Al anotar cuatro requerimientos (2026-12-27) hubo 15 confirmaciones.

Decisión de Diego (2026-12-27): quitar las confirmaciones del flujo rutinario.

## What Changes

- El hook no pregunta por una línea literal que crea o edita un issue o un PR, o que agrega o mueve una tarjeta del tablero, desde la carpeta del proyecto de la sesión. Las tarjetas pueden ser de cualquier tablero al que llegue el token.
- El hook tampoco pregunta por el push literal de una rama `docs/`, como ya hace con `feat/` y `fix/`.
- Todo lo demás sigue igual: el merge, `main`, releases, secretos, `gh api` y el resto preguntan; el forzado y el borrado recursivo forzado se niegan.
- No cambian las políticas de Codex, Gemini CLI ni opencode.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `agent-permissions`: excepción en Claude Code para el flujo rutinario de `gh` y ramas `docs/`.

## Impact

- `agentes/claude-code/permisos/hooks/guard.mjs` y `src/claude-permissions.test.ts`.
- `README.md` («Agent permissions»), `standards/method-session.md` y la entrada «Agentes de código» de `standards/security.md`.
- Necesidades: seguridad (permisos de agentes). Rige en todos los proyectos donde `ia_dev setup` instaló el hook.
