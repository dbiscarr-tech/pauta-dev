# Proposal

## Why

RQ-063 (#105): el hook de permisos de Claude Code lee algunos heredoc distinto que el shell, y lo que sigue puede quedar sin revisar. Se comprobaron ocho formas en las que el hook no opina ante un `rm -rf` que bash sí ejecuta.

## What Changes

- El hook pide confirmación cuando un heredoc (o un `<<` que parece serlo) está escrito de una forma que no puede leer con certeza como el shell.
- La lectura actual de la línea no cambia: la pregunta nueva se suma al final, así que el hook solo puede preguntar o negar más (límite de RQ-063).
- Los heredoc corrientes siguen sin pregunta.
- Se esperan algunas preguntas nuevas en formas legítimas poco habituales; se miden sobre los comandos reales antes de cerrar.

No se intenta leer como el shell las formas dudosas: cada diferencia que quedara sería otro hueco (lo aprendido en RQ-062).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `agent-permissions`: el hook pide confirmación ante un heredoc que no puede leer con certeza.

## Impact

- `agentes/claude-code/permisos/hooks/guard.mjs` y `src/claude-permissions.test.ts`.
- `standards/security.md` (límites del hook).
- Necesidades: seguridad (agentes de código).
- Llega a cada equipo al reinstalar con `ia_dev setup`.
