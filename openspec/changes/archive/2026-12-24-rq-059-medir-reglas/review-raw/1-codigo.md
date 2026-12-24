Rango: 2cefbd0bf8e2e4a12fe3f9bfcb8e4d998af7a8d8..e9ec7841430e07568995c952994efa5ace0dd67f

**Modelo que responde:** `claude-sonnet-5-6` (Sonnet 5.6).

**Alcance:** los 5 archivos del rango (`docs/evaluacion-comportamiento.md`, `docs/REQUIREMENTS.md`, y `.openspec.yaml`, `proposal.md` y `tasks.md` del change archivado). Revisé la coherencia de las cifras, el script frente al texto, conclusiones, límites y datos publicables.

**Comprobado:**
- Ejecuté el script publicado desde el scratchpad. Reproduce 23 sesiones, 1.811 turnos, 48.253, 175 k, 58 %, delegación 3/1/14 y sesión 11/1/7.
- El desglose 13 revisores y 1 solo `web-fetch` es correcto.
- El texto, el proposal, `tasks.md` y la fila RQ-065 coinciden en las cifras.
- La línea base sigue dando 32 sesiones y 50.404.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · docs/evaluacion-comportamiento.md:228-246 falta declarar que las dos ventanas usan modelos distintos y que la línea base mezcla sesiones que no son comparables. De las 32 sesiones de «antes», 23 son de `claude-sonnet-5-5`, 5 de `claude-sonnet-5-6` y 4 de `gpt-oss:20b` (primer turno mediano 16.892), y 2 habían empezado antes de la ventana, así que su «primer turno» no es el primero. Las 23 de «después» son de `claude-sonnet-5-6`. El límite de no atribuir a las reglas solo cubre el contexto medio. Escenario: el lector atribuye a RQ-058 los 2.150 tokens del primer turno, cuando también cambió el modelo. Solo con modelos Claude la línea base da 50.641 (n=28), y solo con sonnet-5-6 da 50.366 (n=5), así que la dirección se mantiene | Baja | delegable | Pendiente |
| C2 · docs/evaluacion-comportamiento.md:284 el script cuenta como «leído» cualquier mención de `method-*.md` en un `Read` o `Bash`, incluidos `grep`, `ls` o una edición de la fuente en este repositorio. Escenario: una de las 3 sesiones de delegación «leído antes» solo hizo un `grep` sobre el anexo. Contando solo `Read` de `standards/` y `cat`/`sed`/`head` da 2 antes, 1 después y 15 de 18 sin leer, no 14. La fila de `method-session.md` no cambia. El límite de la línea 248 no avisa que una mención cuenta como lectura | Baja | delegable | Pendiente |
| C3 · docs/evaluacion-comportamiento.md:239 el texto dice «commit, push o escritura con `gh`», pero la expresión de la línea 264 solo ve `gh pr` o `gh issue` con `create`, `edit`, `comment` o `close`. No ve `gh project item-edit`, `gh pr merge`, `gh label` ni `gh api`, ni comandos precedidos de `VAR=…` o con ruta. Escenario: una sesión cuya única escritura sea `gh project item-edit` queda fuera del denominador. Con una expresión más amplia las cifras de esta ventana no cambian (7 de 19), así que solo falta decirlo como límite | Info | delegable | Pendiente |
| C4 · openspec/changes/archive/2026-12-24-rq-059-medir-reglas/tasks.md:10 la evidencia afirma `npm run check` en verde junto con «change archivado», pero en la cabeza del rango `src/review-raw.test.ts` falla (10 pasan y 1 falla: «un change archivado necesita review.md»). Escenario: otro agente retoma desde `tasks.md`, da el gate por verde y el CI del PR sale en rojo. Se corrige agregando `review.md` y `review-raw/`, repitiendo `check` y actualizando la evidencia | Baja | delegable | Pendiente |

**Descartados:**
- **Seguridad:** el rango es solo documentación y no toca reglas, skills, permisos ni CI, así que no pide revisión de seguridad.
- **Datos de una organización:** la sección solo trae cifras agregadas. El nombre de la carpeta `.claude-udp` ya estaba publicado en las secciones anteriores del mismo documento.
- **Actividad de subagentes:** sus transcripciones están en archivos aparte que el patrón de búsqueda no toma, y no hay eventos `isSidechain` en los archivos leídos. Coincide con lo que dice el texto.
- **«No leído» en 13 sesiones de revisor:** la causa se presenta como hipótesis sin comprobar, así que no excede los datos.
- **«El contexto del resto de la sesión no mejoró»:** se sigue de la tabla (173 k a 175 k y 54 % a 58 %).
- **Reproducibilidad futura (plausible, no lo anoto como hallazgo):** depende de transcripciones locales que se pueden purgar. La línea base todavía se reproduce hoy.

**Anexos leídos:** `~/.claude-personal/skills/revisar-cambio/criterios-codigo.md`, `~/.claude-personal/skills/revisar-cambio/plantilla-review.md` y `~/.claude-personal/standards/method-change-types.md`.

No edité ni commiteé nada en el repositorio. Los scripts auxiliares quedaron en `/private/tmp/claude-502/s/851491123330/scratchpad/c/`.
