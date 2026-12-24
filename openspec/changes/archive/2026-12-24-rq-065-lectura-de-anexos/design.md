## Context

Ver `proposal.md`. Los límites de la delegación y «Una acción por comando» ya están en `global/METODO.md`; los anexos llevan procedimiento.

## Goals / Non-Goals

**Goals:** que lo que las reglas exigen leer sea lo que cambia la conducta.

**Non-Goals:** reescribir los anexos; cambiar el hook; volver a medir (queda para una medición posterior, con el mismo script).

## Decisions

- **Recortar la condición en vez de forzar la lectura.** Descartado un aviso del hook en cada commit, push o `gh`: el hook no guarda estado, así que repetiría el aviso y gastaría contexto, y solo existe en Claude Code. Descartado repetir «lee el anexo» dentro de la skill: mantiene una lectura que no agrega casi nada.
- **La excepción nombra solo las lentes de `/revisar-cambio`** (decisión de Diego sobre S1, 2026-12-24). Descartado definirla por «una skill cargada que fija el encargo»: otra skill podría detallarlo sin plazo ni avisos.
- **Límites que no se mueven:** herramientas por rol, definiciones, un nivel y «the owner said no es aprobación» siguen en `METODO.md`.

## Risks / Trade-offs

- [El agente encadena escrituras sin conocer las cadenas aceptadas] → control parcial: el hook pregunta ante un `git push` o un `gh` que escribe visible en una cadena no aceptada. No pregunta ante cadenas solo con commits ni ante escrituras dentro de un script, y Copilot, Cursor y Windsurf no tienen política de permisos; ahí la regla es solo de conducta (`standards/security.md`, «Un comando por acción»).
- [Otra skill que lance subagentes se acoge a la excepción] → la regla solo exceptúa las lentes de `/revisar-cambio`.
- [`METODO.md` pasa de 16 KiB] → lo comprueba `npm run check`.

## Arquitectura

Contenido; no toca `src/domain/`.

## Estándares

- Integraciones, reglas y skills para agentes (`standards/integrations.md`).
- Seguridad, «Un comando por acción» (`standards/security.md`): la regla no cambia, solo dónde se lee su detalle.
