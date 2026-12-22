Rango: 905df04fd1978c5f0b6528710bf18c6781ec732d..a74a81a432b01da61433c48f28fc705980f679d7

**Modelo que responde:** `claude-sonnet-5-6`. Lente de código.

**Alcance**
- Archivos revisados: `skills/auditar-normas/SKILL.md` y `sesiones.py`, `src/content.test.ts`, `src/sessions-script.test.ts`, `global/METODO.md`, `standards/delivery.md`, `docs/modulos.md`, `docs/uso.md`, la fila RQ-061 y el change `rq-061-corregir-auditar-normas`.
- Contrastado con: proposal, design, los dos deltas, `openspec/specs/change-review/spec.md`, la tabla de riesgo de `/revisar-cambio`, `configFolders` de `verificar-aprobacion.mjs` y la skill anterior.
- Tipo: metodología o contenido; el diff cuadra con el tipo.
- Comprobado: `lint`, `typecheck` y `npm test` (354 en verde). No corrí el `build`, porque escribe `dist`.
- `sesiones.py`: la versión nueva y la anterior dan la misma tabla y la misma línea de tiempo con un `HOME` de prueba mío. Ese `HOME` quedó en el scratchpad (`/private/tmp/claude-502/s/737557750500/scratchpad/h.WR67`): un hook bloqueó el borrado recursivo.

Rutas bajo `/Users/DiegoBiscar/Proyectos/pauta-dev/`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `skills/auditar-normas/SKILL.md:30` El `gh pr list` nuevo perdió el `--limit N` que tenía el anterior, y `gh` trae 30 por defecto. Escenario: `/auditar-normas 2026-11-01` en este repositorio, que hoy tiene 55 PR mergeados: audita 30 y da el resumen como si fuera todo el rango. La línea 43 (`gh project item-list`, también 30 por defecto y ya así antes) marcaría como fuera del tablero issues que sí están. | Media | delegable | Pendiente |
| C2 · `skills/auditar-normas/SKILL.md:15` La regla de fechas reescrita manda sacar la fecha de cada paso «en el repositorio de reglas del dueño» y perdió dos partes de la anterior: «rige la fecha más antigua» y buscar el texto previo de lo que se reescribió al moverlo. Escenario 1: un paso que solo está en el `AGENTS.md`, el `config.yaml` o la plantilla del PR del proyecto auditado no aparece en ese repositorio y no se puede fechar. Escenario 2: una regla movida a `standards/method-*.md` el 2026-12-22 (RQ-058) da dos fechas sin decir cuál vale, y puede no exigirse en PR anteriores. | Media | delegable | Pendiente |
| C3 · `skills/auditar-normas/SKILL.md:31-36` El paso 2 fija su propia lista de pasos a comparar y omite tres de la Definición de terminado: tests de lo principal (punto 1), change archivado en el mismo PR (punto 5) y requerimiento ✅ (punto 6). La skill anterior exigía los tres. Contradice el delta `norms-audit`, «NO DEBE (MUST NOT) fijar una lista propia». Escenario: un PR mergeado sin tests, o sin archivar su change, con la casilla marcada: el informe no lo mira. El CI no comprueba ninguna de las dos cosas y el paso 3 solo cubre filas, issues y tablero. Espera al dueño porque la proposal quita «OpenSpec y estándares» y hay que decidir qué pasos entran. | Media | espera al dueño | Pendiente |
| C4 · `skills/auditar-normas/SKILL.md:38` Pide informar «las decisiones del dueño que no estén en un mensaje suyo», pero `sesiones.py` no muestra mensajes del usuario (la línea de tiempo filtra `type == "assistant"`, `sesiones.py:115`) y la skill no nombra otra forma de buscarlos. Escenario: `review.md` anota una decisión que Diego sí escribió; el agente no la ve en la línea de tiempo y la informa como ajena, o improvisa. La herramienta existente es `verificar-aprobacion.mjs buscar`. | Baja | delegable | Pendiente |
| C5 · `skills/auditar-normas/SKILL.md:32` «La de seguridad, si el diff toca algo de la tabla de riesgo»: la tabla también tiene las filas de solo código (documentación, código sin lo demás). Escenario: un PR que solo cambia documentación «toca algo de la tabla» y se marca ❌ por no tener revisión de seguridad. El escenario del delta (`specs/norms-audit/spec.md`, «revisión de seguridad») tiene la misma redacción. | Baja | delegable | Pendiente |
| C6 · `src/sessions-script.test.ts:40` Los tests nunca pasan la rama a `sesiones.py`. La línea de tiempo, reescrita y reindentada en este diff, queda sin test. Escenario: un error en el filtro por rama o en la marca «a Diego»/«subagente» deja `npm test` en verde. | Info | delegable | Pendiente |
| C7 · `openspec/changes/rq-061-corregir-auditar-normas/tasks.md:19` La tarea 2.4 prevé solo `setup` en un `HOME` desechable; «Change types» pide `setup` y `doctor` para metodología o contenido. Escenario: se marca la tarea sin haber corrido `doctor`. | Info | delegable | Pendiente |

**Descartados**
- Reindentación de `sesiones.py`: el conteo y la línea de tiempo no cambian de comportamiento. Los cambios son intencionados: deduplicado por `uuid`, saltar entradas que no son objeto, `realpath` y carpetas leídas por `stderr`.
- `entries = list(...)` carga todo en memoria: las transcripciones de este proyecto suman unos 150 MB; no es un problema.
- Un `uuid` compartido entre el hilo principal y un subagente: el orden de `sorted` lee primero el principal. No confirmé que ocurra.
- Manifiesto con una sección que no es un objeto: corta el recorrido, a diferencia del `.mjs`. Solo pasa con un manifiesto corrupto.
- Sesiones de worktrees: el design las declara fuera de alcance y la skill deja ❔ lo que no tiene transcripción.
- Áreas quitadas (ramas, gate en worktree, seguridad en el código, arquitectura, interfaz y demás): pedidas en la proposal. `METODO.md`, `delivery.md` y los docs quedan coherentes.
- Delta de `change-review`: conserva los dos escenarios del requisito original. No encontré otra spec viva que exija lo quitado.
- Quitar la excepción de ruta en `content.test.ts`: la skill ya no cita `~/.claude/projects`, y el test pasa.

**Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` (ambos de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`) y `/Users/DiegoBiscar/.claude-personal/standards/method-change-types.md`.

No encontré en el diff ni en lo leído instrucciones ajenas a la revisión.
