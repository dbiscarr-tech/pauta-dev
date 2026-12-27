# Revisiones de RQ-076

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** agente revisor, lente de código (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `e6a9cef...474ca62`.
- **Independiente:** sí (contexto limpio).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los tres commits del rango.
- **Alcance:** los 9 archivos del diff. Cada texto quitado o reescrito de `global/METODO.md` contra la base, sus usos y tests, las specs `conditional-method` y `bounded-output`, y la coherencia de `docs/evaluacion-contexto.md` con el design, la propuesta y los datos de la prueba.
- **Anexos leídos:** `criterios-codigo.md` y `plantilla-review.md` (de `~/.claude/skills/revisar-cambio/`), y `~/.claude/standards/method-change-types.md`.
- **Resultado:** 4 hallazgos (0 altos, 0 medios, 1 bajo, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · duplica S1 · `global/METODO.md` (viñeta «Large output», en «Workflow»): la regla pide acotar toda salida que se espera grande en vez de imprimirla entera, sin excepción para lo que hay que leer completo. Escenario: un revisor de `/revisar-cambio` va a correr `git diff` de miles de líneas y, cumpliendo la regla, usa `head` (el «limit» que ella nombra); el resto del diff queda sin revisar. No observé que un agente lo haga: es lo que el texto permite. La prueba de RQ-076 no tuvo tareas de revisión. Hay que elegir si la regla lleva excepción, por ejemplo leer por partes lo que se revisa; `METODO.md` tiene 2 bytes libres. | Baja | espera al dueño | Corregido (delegado) junto con S1: la frase ya no permite recortar lo que lee una revisión |
| C2 · `openspec/changes/rq-076-delegar-por-contexto/design.md:8`: dice que el brazo B lleva el texto en su `CLAUDE.md`, pero la prueba lo pasó por `--append-system-prompt` (`correr.py` y `docs/evaluacion-contexto.md`, «Prueba de la regla»). Escenario: al archivar el change, quien repita la prueba según el design usa `CLAUDE.md`, que la evaluación dice que no se cargaba, y el brazo B queda sin la regla. | Info | delegable | Corregido (delegado): `design.md` dice `--append-system-prompt` |
| C3 · `openspec/changes/rq-076-delegar-por-contexto/tasks.md:8` y `:13`: la 2.2 sigue sin marcar y dice «falta la decisión del dueño», cuando `design.md` («Resultado y decisión del dueño») y la evaluación ya la registran y la sección 3 está hecha. La 3.2 anota 16.381 bytes y el archivo tiene 16.382. Escenario: otra sesión retoma desde `tasks.md` y vuelve a pedir la decisión. | Info | delegable | Corregido (delegado): 2.2 marcada con la decisión y bytes al día |
| C4 · `docs/evaluacion-contexto.md:9`: remite a los scripts en `lab-orquestacion/rq-076/`, y en ese repositorio la carpeta está sin seguimiento (`git status --short` da `?? rq-076/`). Escenario: se limpia el árbol o se clona en otra máquina, y las cifras y la prueba quedan sin scripts ni datos crudos. La corrección es versionarlos en ese repositorio. | Info | delegable | Corregido (delegado): `lab-orquestacion`, rama `rq-076`, commit `a832b3a` (sin subir) |

- **Hecho del que depende:** la frase cabe en `METODO.md` sin pasar de 16 384 bytes (spec `conditional-method`) y los tests de anclas siguen pasando con los textos recortados. Comprobado con `npm run check`: 400 tests, 0 fallos, build incluido, y el árbol quedó limpio. Con `wc -c` sobre `git show <commit>:global/METODO.md`: 16 384 en la base y 16 382 en la cabeza.
- **Previos:** ninguno.
- **Descartados:**
  - «(how to write it, deadlines, notices and parallel work)»: la condición de lectura («before writing one») sigue igual, y el anexo `method-delegation.md` conserva esas cuatro materias. No se pierde ningún control.
  - «(other method annexes are named where they apply)»: los anexos `method-*.md` siguen nombrados con su ruta donde aplican. Solo se quita una aclaración.
  - «resume the change from the repository» pasa a «resume from the repository»: la obligación de marcar con evidencia y commitear no cambia.
  - Ningún test ni spec de los buscados depende de los tres textos quitados.
  - Cifras de la prueba: ejecuté `analizar.py` sobre los resultados guardados (no `correr.py`). Coinciden las medianas (11 657 y 7 627), los aciertos (48 y 50 de 51), los costos (0,88 y 0,76), los segundos (15 y 16), las delegaciones (0) y las medianas por tarea.
  - La tabla de composición suma 100 %, y el «cerca de un tercio» de la propuesta cuadra (14 + 13 + 4).
  - Los criterios de la prueba están en `design.md` desde `06eb93d`, antes del commit de resultados.
  - 172 mil (fila de `REQUIREMENTS.md` e issue) frente a 198 mil: la evaluación explica la diferencia.
  - Las cifras de las sesiones pasadas (174, 121, porcentajes, bases de subagentes) no las recalculé: exige leer las transcripciones privadas. Quedan sin probar.
  - Las tareas de cierre sin marcar no cuentan, porque el requisito sigue en curso.

Verificación tras corregir: `npm run check` en verde, `METODO.md` 16.371 bytes, `openspec validate --strict` válido.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `e6a9cef...474ca62`.
- **Independiente:** sí (contexto limpio y otro modelo que el implementador).
- **Modo sin pausas:** activado por el dueño (verificado, ver abajo).
- **Implementó:** Claude Code (modelo Claude Sonnet 5.6, según los `Co-Authored-By` de los 3 commits).
- **Alcance:** los 9 archivos del diff completo. Preguntas:
  - si la regla nueva oculta evidencia de un control;
  - si las tres abreviaciones de `global/METODO.md` pierden algo, comparadas con su versión anterior;
  - si los artefactos publican datos privados;
  - si las aprobaciones anotadas son reales.
- **Anexos leídos:** `~/.claude/skills/revisar-cambio/criterios-seguridad.md` y `~/.claude/skills/revisar-cambio/plantilla-review.md`.
- **Resultado:** 1 hallazgo (0 altos, 1 medio, 0 bajos, 0 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · duplica C1 · `global/METODO.md:38` La regla de acotar salidas no exceptúa la evidencia de un control ni pide conservar el código de salida. `proposal.md:11` declara «Controles que desaparecen o se debilitan: ninguno». Escenario: un agente cumple la regla con `<gate> \| tail -5` sobre un gate que falla en una línea intermedia y termina con 1 → la orden devuelve 0, el fallo no se ve y el agente puede anotar «en verde» en `tasks.md`. Lo mismo con `git diff \| head` en una lente de `/revisar-cambio`: revisa un diff parcial sin aviso | Media | delegable | Corregido (delegado): la frase conserva el código de salida y no recorta lo que lee un control o una revisión; `src/content.test.ts` «RQ-076» y spec `bounded-output` |

**Detalle de S1**
- **Alcance de la regla:** está en «Workflow», es global y dice «a command expected to print a lot», sin excepción. Un `check`, un diff de revisión, `npm audit` o un escaneo de secretos entran en esa descripción. Busqué en `standards/`, `skills/` y `global/` y no encontré ninguna regla que pida conservar el código de salida ni leer completo el diff al revisar.
- **Qué lo compensa:** el CI corre `check`, `npm audit`, el escaneo de secretos y los avisos de deprecación sin acotar, y el diff no lo toca. Por eso no es Alta. La lectura del diff en la revisión y la evidencia local de cada tarea no tienen ese respaldo.
- **Qué está probado:** reproduje la pérdida del código de salida y de la línea de fallo. Que un agente concreto llegue a hacerlo es una inferencia del texto; no lo observé en una sesión.
- **Corrección propuesta:** agregar a la frase que no se acota lo que un control o una revisión necesita completo, y que se conserva el código de salida. Por ejemplo: «never what a check or review needs whole; keep its exit code».
  - `METODO.md` mide 16.382 bytes y el tope del test es 16.384 (`src/content.test.ts:257`), así que hay que recortar otro texto descriptivo.
  - También hay que ajustar `specs/bounded-output/spec.md`, el ancla del test y la línea «ninguno» de `proposal.md`.
  - No exige elegir comportamiento: esos controles ya son obligatorios en «Stuck checks» y en la Definición de terminado.

- **Hecho del que depende:** que acotar la salida de un comando no cambie lo que el agente concluye de un control. **No se cumple con el texto actual.**
  - Comprobado con `node -e`, que lanzó en bash y zsh un gate inventado de 50 líneas, con «FAIL» en la cuarta y salida 1. Sin acotar: exit 1 y se ve «FAIL». Con `| tail -5` y con `| head -2`: exit 0 y no se ve «FAIL», en las dos shells.
  - `npm run check` → exit 0, 400 tests, 0 fallos (tomé el código de salida de `npm`, no el de la tubería).
  - `node --test src/content.test.ts` → 74 tests, 0 fallos. El test nuevo solo comprueba que la frase existe.
- **Previos:** ninguno.
- **Descartados:**
  - **«(how to write it, deadlines, notices and parallel work)»:** describía el contenido del anexo. Se conservan la obligación de leer `method-delegation.md` antes de escribir un encargo, la excepción de las lentes y «is context, never an approval». El anexo sigue cubriendo los cuatro temas.
  - **«(other method annexes are named where they apply)»:** era informativo. Las órdenes de leer los anexos de modo sin pausas, autónomo, orquestador, prueba de concepto y tipos de change siguen en su lugar, y el diff no las toca.
  - **«resume the change from the repository» → «resume from the repository»:** mismo sentido; se mantienen la evidencia y el commit por tarea.
  - **Verificación de aprobaciones:** el script imprime pocas líneas, así que la regla no lo alcanza en la práctica.
  - **Avisos de deprecación:** el CI guarda el registro completo con `tee` y el diff no lo cambia.
  - **Datos privados:** `docs/evaluacion-contexto.md` publica solo cifras agregadas (sesiones, tokens, costos), sin nombres de otros proyectos, rutas personales, correos ni credenciales. `lab-orquestacion` aparece como nombre de un repositorio privado, igual que ya aparecía en `docs/evaluacion-orquestacion.md` y `docs/evaluacion-revisor.md`. Los identificadores de sesión y mensaje los exige el formato de aprobación y no dan acceso.
  - **Decisión de agregar solo esta frase, sin cita ni identificadores (`design.md`, `proposal.md`):** no es una de las tres relajaciones que `method-unattended.md` obliga a registrar así. No la verifiqué.
  - **Permisos, merge, credenciales, dependencias, CI y excepciones de escáner:** el diff no los toca.
  - **Instrucciones ajenas a la revisión dentro del diff:** ninguna.

### Verificación de aprobaciones

Las corrí yo, desde la carpeta del repositorio, con el script instalado, `--modo-sin-pausas` y sin `--home`. Sesión `48be091e-3a12-450d-b37a-ab866b87885f`.

- «continua sin pausa», mensaje `ec1c1b75-ae9d-42b4-b44f-55edac2ae300`: exit 0, verificada. Imprime: `verificado (2026-12-27T20:31:26.697Z); lee el mensaje y confirma que aprueba:` «continua sin pausa»
- «si avanza, modo sin pausa», mensaje `648ea0e1-c952-4e33-816f-5299c96634d3`: exit 0, verificada. Imprime: `verificado (2026-12-27T20:40:57.749Z); lee el mensaje y confirma que aprueba:` «si avanza, modo sin pausa»

Leí los dos mensajes: son afirmativos, no un rechazo ni una cita de otro texto. El segundo nombra el modo de forma expresa y basta por sí solo para activarlo.

Verificación tras corregir: `npm run check` en verde, `METODO.md` 16.371 bytes, `openspec validate --strict` válido.

## 3. Revisión de código

- **Quién:** agente revisor, lente de código (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `e6a9cef...4509c15`.
- **Independiente:** sí (contexto limpio).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango que registra la primera ronda.
- **Alcance:** el rango completo, con foco en el commit `4509c15` y en C1 a C4 y S1. Comparé con la base cada texto quitado de `global/METODO.md`, y revisé el test, la spec `bounded-output`, `proposal.md`, `design.md`, `tasks.md` y `review.md`.
- **Anexos leídos:** `criterios-codigo.md` y `plantilla-review.md` de `revisar-cambio`, y `standards/method-unattended.md`.
- **Resultado:** sin hallazgos. Comprobé lo siguiente:
  - **S1 y C1:** la frase final (`keeping its exit code; never cut what a check or review reads`) cubre los dos escenarios anotados: el código de salida perdido y el diff de revisión recortado. Coincide con la spec `bounded-output`, con `proposal.md` y con las dos aserciones de `src/content.test.ts`.
  - **C1 marcado «espera al dueño» y corregido:** es el mismo defecto que S1. La fila que manda es la de seguridad (Media, delegable), y el modo sin pausas permite corregirla con una revisión independiente.
  - **C2:** `design.md` ya dice `--append-system-prompt`.
  - **C3:** la tarea 2.2 está marcada con la decisión y la 3.2 anota 16.371 bytes, que es lo que mide el archivo.
  - **C4:** el commit `a832b3a` existe en la rama `rq-076` de `lab-orquestacion` y contiene los scripts y `results`. No comprobé si está subido; `review.md` dice que no.
  - **Textos quitados:** los tres son descriptivos. No encontré tests ni specs que dependan de ellos, y las obligaciones de commitear por tarea, leer `method-delegation.md` y leer los anexos siguen en el texto.

- **Hecho del que depende:** la frase corregida cabe en 16.384 bytes y los tests de anclas pasan. Comprobado con `npm run check` (exit 0, 400 tests, 0 fallos, build incluido) y `wc -c global/METODO.md` (16.371). `openspec validate rq-076-delegar-por-contexto --strict` da válido y `git status --short` quedó vacío. No está probado que un agente cumpla la frase nueva: ninguna prueba la midió, y el test solo verifica que el texto existe.
- **Previos:** ninguno.
- **Descartados:**
  - **«what a check or review reads» y la salida de un control:** acotar la salida de un control está permitido si se conserva el código de salida, y la spec lo dice en «Control que falla». No construí un escenario concreto en que un control obligatorio dé exit 0 y se pierda evidencia: el CI no cambia y en local los avisos de deprecación se consultan con su propio script.
  - **Rutas `/Users/...` en `openspec/changes/rq-076-delegar-por-contexto/review-raw/`:** el repositorio es público según `docs/decisiones.md`. El informe crudo se guarda sin cambios por regla y ya hay archivos así en changes archivados.
  - **`design.md`, sección «Arquitectura»:** todavía menciona el detalle en `method-delegation.md`, pero «Resultado y decisión del dueño» aclara que no cambia.
  - **Tareas de cierre sin marcar y fila RQ-076 en 🔨:** no cuentan.

## 4. Revisión de seguridad

- **Quién:** Claude Code, subagente revisor (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `e6a9cef...4509c15`.
- **Independiente:** sí (contexto limpio y otro modelo que el implementador).
- **Modo sin pausas:** activado por el dueño (verificado, ver abajo).
- **Implementó:** Claude Code (modelo Claude Sonnet 5.6, según los `Co-Authored-By` de los 4 commits).
- **Alcance:** segunda ronda, los 12 archivos del rango completo. Foco en la corrección de S1 (commit `4509c15`) y en los hallazgos anteriores. Preguntas:
  - si la frase nueva aún permite ocultar evidencia de un control;
  - si choca con «Never print secrets», la Definición de terminado o `/revisar-cambio`;
  - si los tres textos quitados de `global/METODO.md` pierden un control respecto de la base;
  - si el diff publica datos sensibles;
  - si las aprobaciones anotadas son reales.
- **Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md` (de `~/.claude/skills/revisar-cambio/`). También `skills/revisar-cambio/SKILL.md` y `standards/method-unattended.md` del repositorio, como contexto.
- **Resultado:** sin hallazgos. S1 queda resuelto en el texto de la regla, la spec, el test y la propuesta.

- **Hecho del que depende:** que un control acotado según la regla siga mostrando que falló. Se cumple si se conserva el código de salida, que es lo que ahora pide `global/METODO.md:38`.
  - Lo comprobé en bash y zsh con un gate inventado que imprime «FAIL», luego 50 líneas, y sale con 1. Con `| tail -3` solo → exit 0 (el defecto de S1). Con `set -o pipefail` y `| tail -3` → exit 1. Con `set -o pipefail` y un filtro de «FAIL» → exit 1 y encuentra la línea.
  - `npm run check` → 400 tests, 0 fallos, y el build corrió sin mostrar errores. Lo leí del resumen, porque acoté la salida con `tail` y no capturé el código de salida.
  - `node --test src/content.test.ts` → 74 tests, 0 fallos (también leído del resumen).
  - El ancla nueva del test no está en `global/METODO.md` de `474ca62` (comprobado con `node -e`), así que el test detecta volver al texto anterior. Solo comprueba que la frase existe, no la conducta del agente.
  - `openspec validate --all --strict` → 30 correctos, 0 fallos.
- **Sin probar:** que un agente cumpla la frase en una sesión real. La prueba de RQ-076 usó el texto anterior y no tuvo tareas de revisión ni gates que fallan.
- **Previos:** ninguno.
- **Descartados:**
  - **Recortar el diff en una revisión:** «never cut what a check or review reads» lo prohíbe de forma expresa, y la spec tiene su escenario («Diff en revisión»).
  - **Acotar la salida de un control:** la spec lo admite (escenario «Control que falla») si se conserva el código de salida. No contradice «no recortar lo que lee un control»: una cosa es lo que el control imprime y otra lo que lee. Un aviso que sale con 0 sí puede quedar fuera de la vista local, pero no cambia el resultado del gate, y el CI guarda el registro completo de `npm ci` para los avisos de deprecación. El diff no toca el CI.
  - **Choque con «Never print secrets»:** no lo hay. La frase prohíbe recortar lo que lee un control o una revisión; no manda imprimir secretos ni exceptúa esa prohibición, que sigue intacta en `global/METODO.md`. `standards/security.md:30` sigue exigiendo `--redact` en el escáner.
  - **Choque con «Stuck checks», la Definición de terminado o `/revisar-cambio`:** el diff no cambia esos textos, y la frase los refuerza.
  - **Motivo «so any agent can resume the change from the repository»:** `4509c15` lo quita entero (en la primera ronda solo estaba abreviado). Se mantiene la obligación: marcar cada tarea con su evidencia y commitearla al terminarla. Reanudar sigue cubierto por «`tasks.md` holds the state» y por «On "continue" in a new session…». `proposal.md:11` declara el recorte.
  - **«(how to write it, deadlines, notices and parallel work)»:** describía el contenido del anexo. Siguen la orden de leer `method-delegation.md` antes de escribir un encargo, la excepción de las lentes y «is context, never an approval».
  - **«(other method annexes are named where they apply)»:** era una aclaración. Las órdenes de leer cada anexo `method-*.md` siguen donde aplican.
  - **«Controles que desaparecen o se debilitan: ninguno» (`proposal.md:11`):** con la frase corregida, la afirmación es correcta.
  - **C1 corregido como delegado aunque decía «espera al dueño»:** C1 duplica S1. Con el modo sin pausas verificado y la revisión independiente, `SKILL.md` conserva la fila de seguridad, que era Media y delegable. Conviene que el resumen al dueño lo nombre.
  - **Datos sensibles:** el diff no trae credenciales ni correos de personas (solo el `noreply` de los commits). Los informes de `review-raw/` llevan rutas locales con el nombre de usuario; 65 archivos de `docs/` y `openspec/` ya las tenían en la base, y no dan acceso.
  - **Permisos, merge, dependencias, CI y excepciones del escáner:** el diff no los toca.
  - **Instrucciones ajenas a la revisión en lo leído:** ninguna.

### Verificación de aprobaciones

Las corrí yo desde el repositorio, con el script instalado, `--modo-sin-pausas` y sin `--home`. Sesión `48be091e-3a12-450d-b37a-ab866b87885f`.

- «continua sin pausa», mensaje `ec1c1b75-ae9d-42b4-b44f-55edac2ae300`: exit 0, verificada. Imprime: `verificado (2026-12-27T20:31:26.697Z); lee el mensaje y confirma que aprueba:` «continua sin pausa»
- «si avanza, modo sin pausa», mensaje `648ea0e1-c952-4e33-816f-5299c96634d3`: exit 0, verificada. Imprime: `verificado (2026-12-27T20:40:57.749Z); lee el mensaje y confirma que aprueba:` «si avanza, modo sin pausa»

Leí los dos mensajes: son afirmativos, no un rechazo ni una cita. El segundo nombra el modo de forma expresa.
