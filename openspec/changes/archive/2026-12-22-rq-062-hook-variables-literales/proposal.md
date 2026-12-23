# Proposal

**Descartado** (Diego, 2026-12-22): el código se retiró y las specs vivas no cambian. Ver `review.md`.

Tipo: metodología o contenido

## Why

RQ-062 (#104). El hook pregunta «A program that comes out of an expansion» cada vez que un agente guarda la ruta de un programa en una variable y lo llama con ella (`U=/ruta/ui; $U …`). En un recorrido de interfaz eso es una pregunta por clic: al repetir contra el hook los comandos de un proyecto (2026-12-22), 41 preguntas fueron de este tipo y la regla propuesta habría evitado 40.

## What Changes

- El hook juzga el programa real cuando la variable que hace de programa se asigna con una ruta absoluta literal al inicio de la línea: decide lo mismo que si la ruta estuviera escrita en su lugar.
- Ante cualquier duda (otro tipo de valor, otra mención del nombre, asignación que no está al inicio, `source`, `.` o `IFS`) sigue preguntando como hoy.
- `standards/security.md` declara la excepción y lo que no cubre.

Decisión de Diego (2026-12-22): crear el requerimiento y preparar esta propuesta. La aprobación está en `design.md`.

Fuera de alcance: `"$@"` dentro de una función, rutas relativas o sin ruta (`G=git`), variables heredadas de otra llamada y expansiones como argumento (ya no preguntan).

## Capabilities

### New Capabilities

### Modified Capabilities
- `agent-permissions`: el hook resuelve una variable con ruta literal antes de juzgar el programa.

## Impact

- `agentes/claude-code/permisos/hooks/guard.mjs`, `src/claude-permissions.test.ts`, `standards/security.md` y `src/content.test.ts`.
- Necesidad: seguridad (permisos de agentes). Relaja un control: lleva revisión de seguridad.
