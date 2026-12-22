# Revisiones de RQ-061

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `905df04...a74a81a`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** la skill reducida y `sesiones.py` contra su versión anterior, tests, METODO.md, `delivery.md`, docs y el change.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `method-change-types.md` instalados.
- **Resultado:** 7 hallazgos (3 medios, 2 bajos, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `skills/auditar-normas/SKILL.md:30` El `gh pr list` nuevo perdió el `--limit N` que tenía el anterior, y `gh` trae 30 por defecto. Escenario: `/auditar-normas 2026-11-01` en este repositorio, que hoy tiene 55 PR mergeados: audita 30 y da el resumen como si fuera todo el rango. La línea 43 (`gh project item-list`, también 30 por defecto y ya así antes) marcaría como fuera del tablero issues que sí están. | Media | delegable | Corregido (delegado): 056bd0f. |
| C2 · `skills/auditar-normas/SKILL.md:15` La regla de fechas reescrita manda sacar la fecha de cada paso «en el repositorio de reglas del dueño» y perdió dos partes de la anterior: «rige la fecha más antigua» y buscar el texto previo de lo que se reescribió al moverlo. Escenario 1: un paso que solo está en el `AGENTS.md`, el `config.yaml` o la plantilla del PR del proyecto auditado no aparece en ese repositorio y no se puede fechar. Escenario 2: una regla movida a `standards/method-*.md` el 2026-12-22 (RQ-058) da dos fechas sin decir cuál vale, y puede no exigirse en PR anteriores. | Media | delegable | Corregido (delegado): 056bd0f. |
| C3 · `skills/auditar-normas/SKILL.md:31-36` El paso 2 fija su propia lista de pasos a comparar y omite tres de la Definición de terminado: tests de lo principal (punto 1), change archivado en el mismo PR (punto 5) y requerimiento ✅ (punto 6). La skill anterior exigía los tres. Contradice el delta `norms-audit`, «NO DEBE (MUST NOT) fijar una lista propia». Escenario: un PR mergeado sin tests, o sin archivar su change, con la casilla marcada: el informe no lo mira. El CI no comprueba ninguna de las dos cosas y el paso 3 solo cubre filas, issues y tablero. Espera al dueño porque la proposal quita «OpenSpec y estándares» y hay que decidir qué pasos entran. | Media | espera al dueño | Corregido: d0dcd36 (Diego aprobó las recomendaciones, «si», 2026-12-22). |
| C4 · `skills/auditar-normas/SKILL.md:38` Pide informar «las decisiones del dueño que no estén en un mensaje suyo», pero `sesiones.py` no muestra mensajes del usuario (la línea de tiempo filtra `type == "assistant"`, `sesiones.py:115`) y la skill no nombra otra forma de buscarlos. Escenario: `review.md` anota una decisión que Diego sí escribió; el agente no la ve en la línea de tiempo y la informa como ajena, o improvisa. La herramienta existente es `verificar-aprobacion.mjs buscar`. | Baja | delegable | Corregido (delegado): 056bd0f. |
| C5 · `skills/auditar-normas/SKILL.md:32` «La de seguridad, si el diff toca algo de la tabla de riesgo»: la tabla también tiene las filas de solo código (documentación, código sin lo demás). Escenario: un PR que solo cambia documentación «toca algo de la tabla» y se marca ❌ por no tener revisión de seguridad. El escenario del delta (`specs/norms-audit/spec.md`, «revisión de seguridad») tiene la misma redacción. | Baja | delegable | Corregido (delegado): 056bd0f. |
| C6 · `src/sessions-script.test.ts:40` Los tests nunca pasan la rama a `sesiones.py`. La línea de tiempo, reescrita y reindentada en este diff, queda sin test. Escenario: un error en el filtro por rama o en la marca «a Diego»/«subagente» deja `npm test` en verde. | Info | delegable | Corregido (delegado): 056bd0f. |
| C7 · `openspec/changes/rq-061-corregir-auditar-normas/tasks.md:19` La tarea 2.4 prevé solo `setup` en un `HOME` desechable; «Change types» pide `setup` y `doctor` para metodología o contenido. Escenario: se marca la tarea sin haber corrido `doctor`. | Info | delegable | Corregido (delegado): 056bd0f. |

Verificación de C1, C2 y C4 a C7: `npm run check` en verde.

- **Descartados:** reindentación sin cambio de comportamiento, memoria, `uuid` entre hilos, manifiesto corrupto, worktrees y las áreas quitadas. Detalle en `review-raw/1-codigo.md`.

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `905df04...a74a81a`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** skill y script contra su versión anterior, controles quitados o movidos y aprobación del dueño.
- **Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md` instalados.
- **Resultado:** 3 hallazgos (1 medio, 1 bajo, 1 informativo). La lente pasó el plazo de 10 minutos.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `skills/auditar-normas/SKILL.md:29-36` (y `openspec/changes/rq-061-corregir-auditar-normas/design.md`, «Sin reemplazo para lo quitado»). Se pierde la búsqueda de commits directos a `main` (`git log --first-parent --no-merges origin/main`), que detectaba si se cumplía «never push to `main`». La propuesta dice que quita «ramas y commits», pero el design no nombra esta pérdida: solo cita el formato de commits, las excepciones del catálogo y el paso de deprecación. Nada equivalente la cubre: `METODO.md` dice que es una regla de conducta que el token no impone; la API devuelve `protected: false` para `main` de este repositorio; `guard.mjs` pregunta, no niega, ante un push normal a `main`, y solo en Claude Code. Escenario: un agente sin ese hook, o una confirmación aceptada por error, sube un commit directo a `main`. No hay PR, y el paso 2 solo recorre `gh pr list --state merged`, así que la auditoría no lo informa. Antes salía ❌. Propuesta: agregar esa línea al paso 2, o anotar en el design que se acepta perderla. | Media | espera al dueño | Corregido: d0dcd36 (Diego aprobó las recomendaciones, «si», 2026-12-22). |
| S2 · `skills/auditar-normas/SKILL.md:21`, `:46` y `:49-51`. El informe debe anotar las carpetas leídas, que ahora incluyen todas las de configuración registradas, y comparar con los otros proyectos de `~/Proyectos`. La skill no pide omitir rutas personales ni nombres de clientes antes de publicarlo. El design (Risks) lo mitiga con «solo las sesiones de la carpeta de ese proyecto», pero el paso 4 corre el script sobre los demás proyectos. Escenario: se audita este repositorio, que es público; `sesiones.py:107` imprime rutas absolutas con el usuario y el nombre de cada carpeta de configuración (una puede llevar el nombre de una organización), y el informe suma ramas de otro proyecto. Si luego se commitea `docs/auditorias/AAAA-MM-DD.md` (no está en `.gitignore`) o se crean los issues ofrecidos en el cierre, eso queda público. Atenuante: el informe no se commitea solo y los issues se ofrecen, no se crean. La comparación entre proyectos ya existía; lo nuevo es leer varias carpetas y anotarlas. Propuesta: anotar las carpetas sin la ruta personal y, en un repositorio público, dejar fuera del informe y de los issues los nombres y ramas de otros proyectos. | Baja | espera al dueño | Corregido: d0dcd36 (Diego aprobó las recomendaciones, «si», 2026-12-22). |
| S3 · `openspec/changes/rq-061-corregir-auditar-normas/design.md`, «Aprobación». La aprobación se anotó como «si», con fecha pero sin `session_id` ni `uuid`, y el change quita comprobaciones de seguridad (permisos en el código, permisos cubiertos por tests, `.env` versionados). «Excepciones a un control de seguridad» de `standards/security.md` pide cita, fecha, `session_id` y `uuid`. Escenario: otra sesión intenta comprobar quién aceptó quitarlas y con «si» no puede, porque el script exige una cita más larga. El alcance sí tiene un mensaje verificable (abajo). Es Info porque aplicar esa norma a recortar una auditoría es interpretable. Propuesta: anotar en el design ese mensaje con sus ids. | Info | espera al dueño | Corregido: d0dcd36 (Diego aprobó las recomendaciones, «si», 2026-12-22). |

- **Descartados:** texto de terceros, permisos de la skill (bajan), rutas del script, `uuid` repetido y `delivery.md`. Detalle en `review-raw/2-seguridad.md`.

## 3. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `a74a81a...d298c36`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** las correcciones de C1 a C7 y S1 a S3.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `method-change-types.md` instalados.
- **Resultado:** 3 hallazgos (1 medio, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C8 · `skills/auditar-normas/SKILL.md:37` (y `openspec/changes/rq-061-corregir-auditar-normas/specs/norms-audit/spec.md:31-33`) `git log --first-parent --no-merges origin/main` toma como commit directo a `main` cada PR mergeado con squash o rebase. Escenario: auditar `~/Proyectos/security-strategy-tracker-ia`, donde `main` tiene 149 commits sin merge en la primera línea y 148 terminan en `(#N)`: el informe marcaría PR mergeados como ❌ «push a main». La skill en 905df04 usaba el mismo comando, y la corrección de S1 lo restituyó sin descontar los commits que pertenecen a un PR. | Media | delegable | Corregido (delegado): 82e5fd2. |
| C9 · `skills/auditar-normas/SKILL.md:32-35` La corrección de C3 borró «la revisión de código antes de `gh pr create`», que estaba en a74a81a y en 905df04, y ninguna otra línea de la skill pide comprobar el orden. Escenario: se abre y mergea un PR y la revisión corre después; `sesiones.py` la cuenta en la rama y el paso se da por cumplido. | Baja | delegable | Corregido (delegado): 82e5fd2. |
| C10 · `skills/auditar-normas/SKILL.md:51` «Las rutas van sin la carpeta personal (`~/…`)» no quita el nombre de usuario de las carpetas que el informe debe anotar: `sesiones.py` imprime `<carpeta>/projects/<ruta del proyecto con guiones>`. Escenario: en este repositorio, público, queda `~/.claude/projects/-Users-<usuario>-Proyectos-pauta-dev`, y lo mismo pasaría en un issue. Es un resto de S2, por eso espera al dueño. | Baja | espera al dueño | Corregido: d57f91c (Diego aprobó las recomendaciones, «si», 2026-12-22). |

Verificación de C8 y C9: `npm run check` en verde.

- **Descartados:** límite de 1000, sintaxis de la búsqueda de aprobaciones y test de la línea de tiempo. Detalle en `review-raw/3-codigo.md`.

## 4. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `a74a81a...d298c36`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** las correcciones de C1 a C7 y S1 a S3; las tres aprobaciones de `design.md`, verificadas.
- **Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md` instalados.
- **Resultado:** 3 hallazgos (2 bajos, 1 informativo). S1, S2, S3 y C3 resueltos.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S4 · `skills/auditar-normas/SKILL.md:39` La auditoría busca las decisiones del dueño solo con `verificar-aprobacion.mjs buscar "<cita>"`, que no distingue a cuál mensaje se refiere una cita corta. Escenario: un `review.md` anota «Corregido (Diego aprobó, «si»)» sin que Diego lo aprobara; `buscar "si"` en este proyecto devuelve hoy 97 mensajes suyos, y el auditor puede dar la decisión por respaldada. La skill no pide usar `verificar` con el `session_id` y el `uuid` anotados, que es lo que exige «Excepciones a un control de seguridad» de `standards/security.md`. Atenuante: la salida trae sesión y fecha, y la auditoría no autoriza nada. Propuesta: usar `verificar` cuando la nota trae ids; si no los trae, usar `buscar` y dejar ❔ una cita corta que no se pueda atar a un solo mensaje por su fecha y a qué respondía. | Baja | espera al dueño | Corregido: d57f91c (Diego aprobó las recomendaciones, «si», 2026-12-22). |
| S5 · `skills/auditar-normas/SKILL.md:39` El comando nuevo pone entre comillas dobles de shell una cita que sale de un PR o de `review.md`, texto que la propia skill trata como dato de terceros. Escenario (plausible; no lo ejecuté): el cuerpo de un PR de un colaborador, editable después del merge, trae como cita del dueño un texto con `$(comando)` o comillas invertidas; si el agente lo copia tal cual en la plantilla, la shell ejecuta ese comando con los permisos del usuario. Atenuante: el agente puede escapar la cita o notar el intento, y los permisos del agente pueden frenar el comando. El mismo patrón ya existía en `/revisar-cambio`; lo nuevo es aplicarlo a todos los PR de un rango. Propuesta: decir que la cita va entre comillas simples y escapada, y que una cita con `$(`, comillas invertidas o `;` no se pasa a la shell: se informa. | Baja | espera al dueño | Corregido: d57f91c (Diego aprobó las recomendaciones, «si», 2026-12-22). |
| S6 · `skills/auditar-normas/SKILL.md:51` La regla de no nombrar otros proyectos depende de que sea público el repositorio auditado, no el repositorio donde se crea el issue. Escenario (plausible): se audita un proyecto privado, el paso 4 encuentra la causa en las reglas globales y el issue ofrecido se crea en `pauta-dev`, que es público, con el nombre o las ramas del proyecto privado. Atenuante: los issues se ofrecen, no se crean solos. Propuesta: aplicar la regla también cuando el destino del issue es público. | Info | espera al dueño | Corregido: d57f91c (Diego aprobó las recomendaciones, «si», 2026-12-22). |

- **Descartados:** otros tipos de merge, límite de 1000, script del repositorio auditado y rutas personales en `review-raw/`. Detalle en `review-raw/4-seguridad.md`.
