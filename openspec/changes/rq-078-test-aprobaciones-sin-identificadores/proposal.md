# Proposal

Tipo: metodología o contenido

## Why

RQ-078 (#140). Las aprobaciones del dueño se anotan con su sesión y su mensaje para poder contrastarlas, pero dos veces se anotaron solo con cita y fecha (RQ-068, S1; RQ-075, S6) y fue un revisor quien lo vio y buscó los identificadores. Es un criterio que se repite: pasa a un control que falle solo.

## What Changes

- Un test nuevo, dentro de `npm run check` (local y CI de este repositorio), falla si el `design.md` o el `review.md` de un change menciona una aprobación del dueño sin un registro completo: cita, fecha, `session_id` y `uuid`.
- La entrada «Excepciones a un control de seguridad» de `standards/security.md` nombra el test en su «Verificación», con lo que no cubre.
- Ninguna comprobación desaparece ni se debilita: la revisión de seguridad sigue ejecutando `verificar-aprobacion.mjs`.

Qué cuenta como mención (heurística, probada contra los dos casos pasados):

- una línea de prosa (no una fila de tabla, donde los hallazgos citan) con una cita «…», una fecha `AAAA-MM-DD`, una palabra de aprobación (aprob…, aprueb…, autoriz…, ratific…, decidi…, activad…; el dueño amplió la lista en la revisión, C1) y «dueño»; o una línea que empieza con `Aprobación:`;
- se cumple si alguna de sus citas tiene en el mismo archivo un registro completo; una línea `Aprobación:` debe estar completa ella misma;
- «sin verificar» en la línea la exime, como permite el anexo (no autoriza nada).

Para que lo apruebes:

- Los changes archivados hasta RQ-075 no se revisan ni se editan; entran los posteriores, los sin número RQ y los que estén en curso.
- El test es de este repositorio: no se instala en otros proyectos.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `agent-privileges`: un requisito nuevo, que las anotaciones incompletas hagan fallar la comprobación.

## Impact

Seguridad (control parcial sobre el registro de aprobaciones) y entrega (gate `npm run check`). Archivos: `src/approval-records.test.ts` (nuevo), `standards/security.md`, `docs/REQUIREMENTS.md`. Sin dependencias nuevas ni cambios en lo que instala el paquete, salvo el texto del estándar.
