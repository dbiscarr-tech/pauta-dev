# Revisiones de RQ-025

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente de solo revisión (modelo `claude-opus-5-5`), 2026-12-18, sobre `main...5c743ac`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según el `Co-Authored-By` del commit y la evidencia de la tarea 1.1 (sesión única).
- **Alcance:** `global/METODO.md`, `GUIA.md`, `docs/metodologia.md`, `src/content.test.ts`, `docs/REQUIREMENTS.md` y el change (`proposal.md`, `design.md`, delta de `change-review`, `tasks.md`). Preguntas: si la regla nueva queda igual en las tres copias y en el delta; si quedó alguna mención del umbral sin actualizar (búsqueda de «8 o más», «8 or more», «eight or more» fuera de `archive/`); si el ancla del test fallaría al revertir la regla; si «tareas de cierre» tiene una definición que el agente pueda aplicar (la regla `tasks` de `openspec/config.yaml` y de la plantilla de `nuevo-proyecto`: «una tarea por cada punto de la Definición de terminado»); si el change cuadra con su tipo (metodología o contenido: `npm run check` con anclas, prueba con `setup` y `doctor` en un home desechable). `npm run check` verde (247 tests) y `openspec validate rq-025-umbral-orquestador --strict` válido.
- **Resultado:** 1 hallazgo (0 altos, 0 medios, 0 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `global/METODO.md:35` («each task is implemented by a subagent») y `openspec/specs/change-review/spec.md:203` («cada tarea de `tasks.md` DEBE implementarla un subagente») siguen diciendo que en modo orquestador todas las tareas van a un subagente, mientras `design.md` (D1) y `proposal.md` dicen ahora que las de cierre no se delegan y las hace la sesión; esa decisión quedó solo en el design. Escenario: change con 9 tareas de implementación y 5 de cierre → modo orquestador; leída al pie de la letra, la regla manda la tarea «`npm run check`» o «`/revisar-cambio`» a un subagente con Haiku, contra lo que el design da por sentado (el conflicto ya existía de forma implícita, porque la sesión es la única que commitea, pero el diff lo hace explícito). Corrección propuesta: en ambas frases, «each implementation task» / «cada tarea de implementación de `tasks.md`», y un escenario en el delta. | Info | delegable | Corregido (delegado): «cada tarea de implementación» en la regla, la spec, la guía y la metodología, con su escenario. Verificado con `npm run check` |

- **Descartados:**
  - Copias de la regla: METODO, GUIA y `docs/metodologia.md` dicen lo mismo («las de cierre no cuentan»); el delta MODIFIED repite completo el requirement con sus dos escenarios y agrega uno nuevo; 317 caracteres, bajo el límite de 500 de `rules.specs`.
  - Menciones sueltas del umbral: no queda ninguna fuera de `archive/` y de la spec viva (que se actualiza al archivar).
  - Ancla: `"8 or more implementation tasks"` en `REVIEW_ANCHORS` falla si se quita «implementation» de METODO; es la vuelta atrás que describe el design.
  - Tareas de verificación de estándares (regla `tasks`: «una tarea por cada estándar»): no son de cierre de la Definición de terminado, así que cuentan como implementación; la lectura es unívoca con la definición de cierre de `config.yaml`.
  - Tipo del change: metodología; la prueba con `setup` y `doctor` en un home desechable está en la tarea 2.3, aún sin marcar, como corresponde.
  - `docs/REQUIREMENTS.md`: fila nueva en 🔨 con enlace a #9; correcto mientras el change no se archive.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente de solo revisión (modelo `claude-opus-5-5`), 2026-12-18, sobre `main...5c743ac`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según el `Co-Authored-By` del commit y la evidencia de la tarea 1.1.
- **Alcance:** aplica porque el diff cambia reglas de agentes (`global/METODO.md`). Preguntas de «Agentes y automatizaciones» y «merge delegado»: si el cambio da credenciales, push a `main` o merge al agente; si amplía lo que un subagente puede hacer o leer; si algo pasa a ejecutar texto externo sin pasar por el dueño; dependencias nuevas.
- **Resultado:** sin hallazgos. Se comprobó: el diff solo cambia el criterio para elegir el modo de aplicación (cuántas tareas cuentan); no toca «Tools by role», «One level», «Security» ni «Who decides the merge»; el límite de lo que un subagente implementador puede hacer (sin commit, sin publicar, sin credenciales de producción) sigue igual; no agrega dependencias (`package.json` sin cambios) ni automatizaciones que lean texto de terceros.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| — | — | — | — |

- **Descartados:**
  - Más tareas en modo de sesión única por el umbral más alto en la práctica: no es un control de seguridad; el corte por ~150K de contexto sigue igual.
  - La cita «sí, corrige autónomamente» en `proposal.md`: es la aprobación del dueño, no texto externo; no autoriza nada fuera del change.
