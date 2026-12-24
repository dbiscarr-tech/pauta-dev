## Why

RQ-065 (#109). La medición de RQ-059 (`docs/evaluacion-comportamiento.md`) halló `method-delegation.md` sin leer en 14 de 18 sesiones que lanzaron un subagente, y `method-session.md` sin leer en 7 de 19 con commit, push o escritura con `gh`.

- Delegación: 13 de las 14 omisiones lanzaron un revisor. `/revisar-cambio` ya fija su encargo (qué devolver, plazo, cuándo termina, avisos), así que el anexo se pide donde no agrega casi nada.
- Sesión: al revisar las 7 sesiones, solo 1 intentó encadenar escrituras en un comando. La regla principal ya está en `METODO.md`, con un respaldo parcial del hook; lo que falta en la carga permanente es cómo publicar un cuerpo largo.

## What Changes

- «Assignments» de `METODO.md`: el anexo se lee antes de escribir un encargo, salvo el de las lentes de `/revisar-cambio`, que fija esa skill.
- `/revisar-cambio` incorpora lo único que solo decía el anexo: los avisos de un subagente son de unas 100 palabras, con el detalle en archivos, sin acortar informes, revisiones ni decisiones que esperan al dueño.
- `METODO.md` incorpora la regla de los cuerpos largos (`--body-file`, y mostrar el texto antes del `gh` que lo publica).
- «Before X, read Y»: `method-session.md` se lee al cerrar una tarea, preguntar o esperar al dueño, o crear un proyecto; ya no por el primer commit, push o escritura con `gh`.

Controles que se recortan y su reemplazo (criterio de #103):

| Deja de exigirse | Reemplazo |
|---|---|
| Leer el anexo de delegación antes de lanzar las lentes de revisión | El encargo de `/revisar-cambio`, con la regla de los avisos |
| Leer antes del primer commit o push las cadenas aceptadas | La regla de `METODO.md`. El hook solo pregunta ante un `git push` o un `gh` que escribe visible; no cubre cadenas solo con commits, scripts ni agentes sin política de permisos |
| Leer antes del primer `gh` que escribe lo de los cuerpos largos | La misma regla, ahora en `METODO.md` |
| Fuera de Claude Code, leer lo anterior donde no hay hook | La regla de `METODO.md`, solo como norma de conducta |

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `conditional-method`: cuándo se leen los anexos de delegación y de sesión.

## Impact

`global/METODO.md` (tope de 16 KiB; hoy 15.612 bytes), `skills/revisar-cambio/SKILL.md`, `src/content.test.ts`, `standards/security.md` si describe la condición, y `docs/REQUIREMENTS.md`. Necesidades: integraciones (reglas y skills para agentes) y seguridad (reglas que lanzan subagentes: pide revisión de seguridad). Sin código de la app, datos ni dependencias. Llega a las carpetas de configuración al correr `ia_dev setup`.
