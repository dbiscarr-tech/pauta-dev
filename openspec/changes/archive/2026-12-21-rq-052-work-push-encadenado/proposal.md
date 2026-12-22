# Proposal

Tipo: metodología o contenido

## Why

RQ-052 (#81). La medición de RQ-047 (2026-12-21, `docs/evaluacion-comportamiento.md`) mostró que la regla «una acción por comando» no redujo las confirmaciones del hook: subieron de 8,6 a 11,6 por 100 llamadas. Los `git push` encadenados (`cd … && git push …`, `git add … && git commit … && git push …`) siguen preguntándose porque `WORK_PUSH` solo deja pasar el push como línea literal sola. Decisión de Diego (2026-12-21): ampliar el hook en vez de esperar otra medición.

## What Changes

- `WORK_PUSH` en `agentes/claude-code/permisos/hooks/guard.mjs` deja de aceptar solo un push: acepta una línea de hasta cuatro pasos unidos con ` && `, cada uno literal y de una lista cerrada: `cd <ruta>`, `git add <rutas>`, `git commit -m <mensaje simple>` y el push de rama de trabajo que ya existe. El push va último.
- Sigue preguntando o negando todo lo demás: `;`, `||`, tuberías, redirecciones salvo `2>&1`, variables, sustituciones, heredocs, scripts, mensajes con `$`, comillas invertidas o saltos de línea, y cualquier push que no sea `origin feat|fix/…` con su nombre.
- Se actualizan los tests del hook, que hoy afirman que `git commit … && git push …` pregunta.
- Se ajusta la frase de `standards/security.md` y de `global/METODO.md` («The hook recognizes a work-branch push only as a literal line on its own, so a chained one asks»).

Fuera de alcance: los `gh` que escriben, los scripts con `S=…` y los heredocs de Python, que siguen preguntando.

## Capabilities

### New Capabilities

### Modified Capabilities
- `agent-permissions`: el requisito «Push de ramas de trabajo en Claude Code» admite la secuencia `cd`, `git add`, `git commit` y push de rama de trabajo.

## Impact

- `agentes/claude-code/permisos/hooks/guard.mjs` y `src/claude-permissions.test.ts`.
- `global/METODO.md`, `standards/security.md` (una frase cada uno) y `src/content.test.ts` si una ancla cambia.
- Toca permisos de agentes: lleva revisión de seguridad.
