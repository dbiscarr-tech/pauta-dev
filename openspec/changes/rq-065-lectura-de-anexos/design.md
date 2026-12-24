## Context

Ver `proposal.md`. Los límites de la delegación y «Una acción por comando» ya están en `global/METODO.md`; los anexos llevan procedimiento.

## Goals / Non-Goals

**Goals:** que lo que las reglas exigen leer sea lo que cambia la conducta.

**Non-Goals:** reescribir los anexos; cambiar el hook; volver a medir (queda para una medición posterior, con el mismo script).

## Decisions

- **Recortar la condición en vez de forzar la lectura.** Descartado un aviso del hook en cada commit, push o `gh`: el hook no guarda estado, así que repetiría el aviso y gastaría contexto, y solo existe en Claude Code. Descartado repetir «lee el anexo» dentro de la skill: mantiene una lectura que no agrega casi nada.
- **La excepción se define por quién fija el encargo** («a loaded skill fixes the assignment») y nombra `/revisar-cambio`, para que no se use con un encargo escrito por la sesión.
- **Límites que no se mueven:** herramientas por rol, definiciones, un nivel y «the owner said no es aprobación» siguen en `METODO.md`.

## Risks / Trade-offs

- [El agente encadena escrituras sin conocer las cadenas aceptadas] → el hook pide confirmación; nada pasa sin preguntar.
- [Otra skill que lance subagentes se acoge a la excepción] → solo vale si la skill fija el encargo, y la regla nombra la que lo hace.
- [`METODO.md` pasa de 16 KiB] → lo comprueba `npm run check`.

## Arquitectura

Contenido; no toca `src/domain/`.

## Estándares

- Integraciones, reglas y skills para agentes (`standards/integrations.md`).
- Seguridad, «Un comando por acción» (`standards/security.md`): la regla no cambia, solo dónde se lee su detalle.
