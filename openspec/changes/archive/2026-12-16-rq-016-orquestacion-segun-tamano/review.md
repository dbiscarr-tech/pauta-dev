# Revisiones de RQ-016

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente revisor (modelo `claude-opus-5-5`), 2026-12-16, sobre `reglas-antes-rq-016...25da975`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según lo informado por la sesión; el change se aplicó sin modo orquestador (3 tareas de código, todas de la sesión).
- **Alcance:** `global/METODO.md`, `global/CLAUDE.md`, `GUIA.md`, `README.md`, `docs/metodologia.md`, `docs/REQUIREMENTS.md`, `src/content.test.ts` y los artefactos del change (`proposal.md`, `design.md`, delta de `change-review`, `tasks.md`). Preguntas: ¿queda texto con la regla anterior («3 o más tareas», orquestador por defecto) en el repositorio?; ¿METODO.md, CLAUDE.md, la spec y el design dicen lo mismo?; ¿la evidencia de `~/Proyectos/lab-orquestacion` (`RESULTADOS.md`, `results/runs.jsonl`, `run.py`, `tasks/`) sostiene lo que afirman el proposal y el design? Tipo del change: metodología o contenido (cuadra con el diff). Comprobado: `openspec validate rq-016-orquestacion-segun-tamano --strict` válido; `npm test` 190 de 190.
- **Resultado:** 6 hallazgos (0 altos, 0 medios, 3 bajos, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `proposal.md:3` («changes de 6 a 7 tareas») y `design.md:22` («el lab solo muestra que con 6 y 7 no conviene») afirman algo que la evidencia no sostiene: las tres tareas del lab (`tasks/t1..t3/base/tasks.md`) tienen 6 tareas cada una y los brazos orquestados lanzaron 6,0 a 6,1 subagentes de media (`results/runs.jsonl`). Escenario: quien revise el umbral 8 lee que 7 tareas ya se midió → nunca se midió 7; el tramo sin evidencia es 7 en adelante, no 8 en adelante. | Baja | delegable | Corregido (delegado) |
| C2 · `global/METODO.md:14` y `global/CLAUDE.md:14` siguen diciendo «everything else in Sonnet» / «el resto, en Sonnet», justo encima de la línea nueva «Implementer model in orchestrator mode: Haiku». Escenario: un agente lee la línea del modelo por defecto como regla cerrada → hay dos reglas que se pisan textualmente para la implementación en modo orquestador; conviene que la línea del modelo por defecto exceptúe al implementador del orquestador. | Baja | delegable | Corregido (delegado) |
| C3 · `global/METODO.md:35` exige «say which mode you use before starting», pero el requisito nuevo del delta (`specs/change-review/spec.md:10`) no lo recoge, y la spec es el contrato. Escenario: un change aplicado sin avisar el modo cumple la spec y viola METODO.md. El texto anterior tenía su equivalente en la spec («si decide no hacerlo, se lo avisa a Diego»), que el delta quita. | Baja | delegable | Corregido (delegado) |
| C4 · `design.md:16` («Anthropic midió unos 4 puntos menos de éxito con subagentes Haiku bajo Opus») y `design.md:12` («Coincide con la guía de costo…: delegar rindió sobre todo en trabajo más grande que un contexto») no tienen respaldo en el lab ni cita precisa (la de los 4 puntos no tiene enlace). Plausible, no verificado. Escenario: quien audite D2 no puede comprobar la cifra que pesa en contra de Haiku. | Info | delegable | Corregido (delegado) |
| C5 · `design.md:26` (D2) aplica Haiku justo donde la evidencia no llega: el orquestador queda solo para changes de 8 o más tareas o de más de ~150K, y el lab solo midió changes de 6 tareas en los que todas las corridas aprobaron todo (las tareas no distinguen calidad, `RESULTADOS.md`). El design lo reconoce en «Límites», pero D2 no dice qué se hace si en el primer change grande Haiku falla a menudo (p. ej., revisar D2 tras N tareas escaladas). Escenario: change de 10 tareas con escalada frecuente a Sonnet → paga Haiku más Sonnet por tarea, sin regla para volver atrás salvo revertir el PR. | Info | espera al dueño | Corregido: opción A, decidida por Diego el 2026-12-16 (2 tareas subidas → el resto directo con Sonnet, con aviso) |
| C6 · `design.md:31` cita «Agentes de código» de `standards/integrations.md`; en ese archivo la sección es «Reglas y skills para agentes de código» (`standards/integrations.md:47`) y «Agentes de código: privilegios y entradas no confiables» está en `security.md:33`. Escenario: quien siga la cita busca un título que no existe en ese archivo. | Info | delegable | Corregido (delegado) |

- **Descartados:**
  - Texto con la regla anterior: `git grep` de «3 o más tareas», «3 or more tasks», «orquestador» y «orchestrat» en `HEAD` (sin `archive/`) solo encuentra la regla nueva, el `Requirement: Modo orquestador por defecto` de `openspec/specs/change-review/spec.md:75-94` (lo quita el delta al archivar; `openspec validate --strict` pasa), la fila histórica de RQ-005 en `docs/REQUIREMENTS.md:11` (historia, no regla) y el fixture de `src/infrastructure/reviews.test.ts:21` (dato de test). Ninguna skill (`auditar-normas`, `revisar-cambio`) ni plantilla de `nuevo-proyecto` repite el umbral.
  - Las reglas **instaladas** (`~/.claude/CLAUDE.md`, de 2026-11-01) siguen diciendo «por defecto en changes de código con 3 o más tareas»: no es del diff; lo cubre la tarea 5 (`ia_dev setup` en carpeta aislada) y luego el `setup` real.
  - Cifras del proposal y del design: 54 corridas válidas (6 brazos × 3 tareas × 3 repeticiones, todas `success`); «unas 4 veces más» cuesta (0,475 / 0,121 = 3,9) y tarda (143 / 35 = 4,1) en sonnet → sonnet frente a sonnet solo; Haiku como implementador cuesta la mitad (0,237 frente a 0,475); revisor Sonnet 8 de 8 igual que Opus. Coinciden con `results/runs.jsonl`. «Claude Code sin reglas instaladas» coincide con `--setting-sources ''` de `run.py`.
  - Que haiku solo (0,013 USD) sea 10 veces más barato que sonnet solo no obliga a cambiar el modelo por defecto: el design no lo propone y las tareas no distinguen calidad; queda como dato del lab.
  - Ambigüedad de si «code changes» de METODO.md abarca también las cláusulas de ~150K y «when the owner asks»: el delta y la GUIA las leen igual (cualquiera de las tres basta) y no cambia el resultado.
  - `GUIA.md` nombra Haiku y Sonnet en vez del valor configurable: es la guía personal de Diego, en la que esos son sus valores.
  - `src/content.test.ts`: las anclas nuevas existen en METODO.md y el test pasa; quitar «3 or more tasks» de las anclas es lo esperado.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente revisor (modelo `claude-opus-5-5`), 2026-12-16, sobre `reglas-antes-rq-016...25da975`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según lo informado por la sesión.
- **Alcance:** el diff cambia reglas para agentes de código (`global/METODO.md`, `global/CLAUDE.md`). Preguntas: ¿algún control del texto anterior del modo orquestador se pierde o se debilita?; ¿el implementador más barato recibe más privilegios, credenciales, push o merge?; ¿algo pasa a ejecutar texto externo sin el dueño?
- **Resultado:** sin hallazgos. Comprobado: se conservan, palabra por palabra, que solo la sesión marca `tasks.md` y commitea, que verifica con `check` y leyendo el diff sin fiarse del «listo», que el subagente devuelve las decisiones que no son suyas, y la sección «Delegation» (herramientas por rol, sin commit, sin publicar, sin credenciales de producción; un solo nivel de subagentes), que aplica también fuera del modo orquestador. La escalada a Sonnet la decide la sesión, no el subagente ni un texto externo, y «when the owner asks» es el dueño. Nada del diff toca merge, push a `main` ni credenciales.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| — | — | — | — |

- **Descartados:** que un modelo más chico sea más sensible a instrucciones incrustadas en texto externo es plausible en general, pero no hay un escenario concreto en el diff: el subagente sigue sin credenciales ni commit, y la sesión lee cada diff antes de marcarlo.
