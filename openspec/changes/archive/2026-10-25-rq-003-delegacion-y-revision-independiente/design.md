# Design

## Context

La regla vive en el punto 3 de la «Definición de terminado» de `global/CLAUDE.md` y en `skills/revisar-cambio/SKILL.md` (paso 5: «Diego decide cada fila»; regla «Solo revisa… qué se corrige lo decide Diego»). `skills/auditar-normas/SKILL.md` verifica las revisiones. Ver proposal.md - Why para la medición.

Hoy `revisar-cambio` declara `model: opus`, pero corre en la misma sesión que implementó, así que el modelo cambia y el contexto no. En Claude Code se puede lanzar como subagente (contexto limpio, con el modelo que se indique); en otros agentes (Codex, opencode) se corre la misma skill en una sesión nueva.

## Goals / Non-Goals

**Goals:**
- Que el agente avance sin parar en los hallazgos que Diego casi siempre aprueba.
- Que la revisión la haga un contexto y un modelo distintos, y que quede registrado si no fue así.

**Non-Goals:**
- Orquestador externo o fábrica automatizada.
- Cambiar quién hace el merge, ni la prueba en la app, ni la revisión de seguridad como paso.
- Medir independencia con herramientas nuevas: se reporta desde `review.md`, que ya existe.

## Decisions

1. **Umbral por severidad y origen, no por tipo de cambio.** Delegar Media, Baja e Info de la revisión de código; esperar en Alta o Crítica y en todo hallazgo de seguridad. Razón: los datos no permiten una matriz por tipo de cambio (no hubo hallazgos críticos ni altos en 223), y la severidad ya existe en el formato de `review.md`. La excepción «exige elegir comportamiento» cubre los casos donde Diego sí decidió (por ejemplo, el tope de descarga de `app-kit`).
2. **La decisión sigue en la misma columna.** Se escribe «Corregido (delegado): …» en «Decisión (Diego)» sin tocar el significado de esa columna. Lo único que se agrega a la tabla es la columna «Clasificación», que pone el revisor; las revisiones anteriores con tres columnas siguen siendo válidas porque cada revisión es una sección propia. «Pendiente» sigue significando «espera a Diego», y la regla de no archivar con «Pendiente» no cambia.
3. **Independencia = contexto limpio + otro modelo o agente.** Orden de preferencia: otro agente de código con la skill instalada (Codex, opencode); si no, un subagente con otro modelo que el que implementó. Un subagente con contexto limpio y el mismo modelo se marca «parcial» (la delegación vale y la auditoría lo informa). Si ninguno está disponible, se permite revisar en la misma sesión pero se marca «no independiente», se avisa a Diego y no se corrige nada sin su decisión: el revisor solo propone la corrección. En modo orquestador, la sesión anota el modelo de cada subagente en la evidencia de la tarea, porque los commits llevan el de la sesión. Razón: bloquear el flujo cuando solo hay un agente sería peor que registrar la limitación. Se descarta exigir siempre un agente de otro proveedor, porque no siempre hay otro instalado.
4. **`auditar-normas` reporta, no bloquea.** Agrega una línea al informe con las revisiones marcadas «no independiente» y las correcciones delegadas, para poder volver a medir.
5. **El revisor clasifica; quien implementa ejecuta.** Cada hallazgo lleva «delegable» o «espera a Diego» puesto por el revisor, que no tiene interés en el código que revisa. Si quien corrige discrepa, deja el hallazgo en «Pendiente» en vez de reclasificarlo.
6. **Modo orquestador, opcional y con pocas líneas en `global/CLAUDE.md`.** La sesión es la única que escribe `tasks.md` y commitea (un solo punto de escritura y de verificación); los subagentes implementan una tarea cada uno y devuelven diff y evidencia. Se descarta un subagente corrector aparte: los hallazgos suelen tocar uno o dos archivos y se reutiliza un implementador nuevo. Se descarta una skill nueva (YAGNI): es una convención de la sesión, no un procedimiento largo.
7. **Sin código del instalador.** Todo es contenido (Markdown) que `ia_dev setup` ya copia. Un test de contenido en `src/content.test.ts` verifica que las anclas de la regla existan en `global/CLAUDE.md` y en `revisar-cambio`, para que no se pierdan en una edición.

## Arquitectura

No toca `src/domain` ni `src/infrastructure`, ni lo que ejercita `src/architecture.test.ts`. El único código es un test de contenido, junto a los existentes.

## Estándares

- **Entrega** (`~/.claude/standards/delivery.md`): sin dependencias nuevas; el cambio de flujo queda en `global/CLAUDE.md`, que es la fuente única de la «Definición de terminado»; `docs/metodologia.md` solo la resume.
- **Seguridad** (`~/.claude/standards/security.md`): ningún hallazgo de seguridad se delega.

El catálogo no cubre «cómo se reparte la decisión entre agente y persona»; es una regla del flujo de Diego, no un estándar técnico, por eso no se corrió `/evaluar-estandares`.

## Risks / Trade-offs

- [Un hallazgo medio mal corregido llega al PR sin ojos de Diego] → resumen obligatorio, el check vuelve a pasar, la excepción de «elegir comportamiento» y la posibilidad de revertir antes del merge.
- [El agente clasifica mal «exige elegir comportamiento»] → ante la duda, queda Pendiente; el costo es una pregunta de más.
- [Un subagente declara éxito sin haberlo logrado] → la sesión verifica con `check` y lee el diff antes de marcar la tarea.
- [El subagente se topa con una decisión que no es suya y adivina] → debe devolverla a la sesión y detenerse; el prompt de cada tarea lo exige y la spec lo pide.
- [Costo de reconstruir contexto en cada subagente] → el modo es opcional y se recomienda solo en changes de código con varias tareas.
- [«Revisión independiente» con subagente comparte las mismas instrucciones del proyecto] → es independencia de contexto y de modelo, no de criterios; es suficiente para el hueco medido (71 de 82 en la misma sesión).

## Open Questions

- Ninguna que cambie la spec o las tareas. Después de aplicar, se prueba el modo orquestador en el siguiente change de código con varias tareas (no en este, que es de Markdown) y se revisa el umbral con una nueva medición de los `review.md`.
