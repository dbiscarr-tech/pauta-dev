# Revisiones de RQ-059

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-24, sobre `2cefbd0...e9ec784`.
- **Independiente:** sí
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`).
- **Alcance:** los cinco archivos del rango: coherencia de las cifras, script frente al texto, límites y datos publicables.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `method-change-types.md`.
- **Resultado:** 4 hallazgos (3 bajos y 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · docs/evaluacion-comportamiento.md:228-246 falta declarar que las dos ventanas usan modelos distintos y que la línea base mezcla sesiones que no son comparables. De las 32 sesiones de «antes», 23 son de `claude-sonnet-5-5`, 5 de `claude-sonnet-5-6` y 4 de `gpt-oss:20b` (primer turno mediano 16.892), y 2 habían empezado antes de la ventana, así que su «primer turno» no es el primero. Las 23 de «después» son de `claude-sonnet-5-6`. El límite de no atribuir a las reglas solo cubre el contexto medio. Escenario: el lector atribuye a RQ-058 los 2.150 tokens del primer turno, cuando también cambió el modelo. Solo con modelos Claude la línea base da 50.641 (n=28), y solo con sonnet-5-6 da 50.366 (n=5), así que la dirección se mantiene | Baja | delegable | Corregido (delegado): límite sobre modelos y sesiones de la línea base en la sección de RQ-059. |
| C2 · docs/evaluacion-comportamiento.md:284 el script cuenta como «leído» cualquier mención de `method-*.md` en un `Read` o `Bash`, incluidos `grep`, `ls` o una edición de la fuente en este repositorio. Escenario: una de las 3 sesiones de delegación «leído antes» solo hizo un `grep` sobre el anexo. Contando solo `Read` de `standards/` y `cat`/`sed`/`head` da 2 antes, 1 después y 15 de 18 sin leer, no 14. La fila de `method-session.md` no cambia. El límite de la línea 248 no avisa que una mención cuenta como lectura | Baja | delegable | Corregido (delegado): límite con la cifra estricta (15 de 18), comprobada por la sesión. |
| C3 · docs/evaluacion-comportamiento.md:239 el texto dice «commit, push o escritura con `gh`», pero la expresión de la línea 264 solo ve `gh pr` o `gh issue` con `create`, `edit`, `comment` o `close`. No ve `gh project item-edit`, `gh pr merge`, `gh label` ni `gh api`, ni comandos precedidos de `VAR=…` o con ruta. Escenario: una sesión cuya única escritura sea `gh project item-edit` queda fuera del denominador. Con una expresión más amplia las cifras de esta ventana no cambian (7 de 19), así que solo falta decirlo como límite | Info | delegable | Corregido (delegado): límite sobre las escrituras con `gh` que el script no ve. |
| C4 · openspec/changes/archive/2026-12-24-rq-059-medir-reglas/tasks.md:10 la evidencia afirma `npm run check` en verde junto con «change archivado», pero en la cabeza del rango `src/review-raw.test.ts` falla (10 pasan y 1 falla: «un change archivado necesita review.md»). Escenario: otro agente retoma desde `tasks.md`, da el gate por verde y el CI del PR sale en rojo. Se corrige agregando `review.md` y `review-raw/`, repitiendo `check` y actualizando la evidencia | Baja | delegable | Corregido (delegado): este `review.md`, `check` repetido y evidencia de la tarea 2.1 actualizada. |

- **Descartados:** seguridad (solo documentación), datos de una organización (cifras agregadas), actividad de subagentes (coincide con el texto); el detalle, en `review-raw/1-codigo.md`.
- **Verificación:** `npm run check` en verde después de las correcciones.
