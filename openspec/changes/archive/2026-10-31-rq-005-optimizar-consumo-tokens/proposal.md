# Proposal

## Why

RQ-005 (#63). Una medición de 121 sesiones muestra que el costo de la metodología no está en las reglas (menos del 2 % del contexto) sino en las sesiones largas: el contexto promedio es de ~200K tokens por respuesta, la relectura de caché es ~70 % del costo relativo y 4 sesiones superan los 300 mensajes (hasta ~430K de contexto). La regla actual limpia el contexto solo «entre requerimientos distintos», y un change con varias tareas queda en una sola sesión.

## What Changes

- `/clear` o `/compact` entre tareas de un change (o al llegar a ~150K de contexto), además de entre requerimientos. `tasks.md` ya guarda la evidencia y se commitea por tarea, así que no se pierde estado.
- El modo orquestador pasa de opcional a opción por defecto en changes de código con 3 o más tareas; sigue sin aplicar a cambios chicos ni de Markdown.
- Opus queda acotado a `design.md`, `/revisar-cambio` y depuración tras un intento fallido en Sonnet; las demás tareas, en Sonnet.
- Se quita `opusplan` de la regla de modelo (usa Opus en cualquier modo plan).
- Antes de limpiar el contexto, las decisiones dadas en la conversación se anotan en el `design.md` o en la evidencia.
- Se actualiza la spec viva `change-review`.
- Se refleja en `docs/metodologia.md` y `GUIA.md`.
- Fuera de alcance: script de medición (fase posterior, cuando se mida el efecto).

## Capabilities

### New Capabilities

### Modified Capabilities

- `change-review`: el requisito «Modo orquestador opcional» pasa a «Modo orquestador por defecto» (3 o más tareas de código, con aviso si se omite) y exige anotar las decisiones de la conversación antes de limpiar el contexto.

## Impact

- `openspec/specs/change-review/spec.md` (por el delta), `global/CLAUDE.md` (secciones «Flujo» y «Modelo»), `docs/metodologia.md`, `GUIA.md`, `docs/REQUIREMENTS.md`.
- Necesidades del «Proceso en cada funcionalidad»: ninguna (no toca API, datos, identidad, seguridad, observabilidad, integraciones, interfaz ni entrega).
- Se instala en cada agente con `ia_dev setup`.
