# Revisiones de RQ-064

Registro de las revisiones del change y de la decisión sobre cada hallazgo. Las rondas de RQ-063, incluido en el rango, están en `openspec/changes/archive/2026-12-22-rq-063-hook-heredoc/review.md`.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...4f8fe6c97794d50ac590a6f4341e6c8aeee8f4c2`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** lo de RQ-064 (`guard.mjs`, tests, `standards/security.md`, change y fila del requerimiento); no repitió RQ-063.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `SKILL.md`; de `method-change-types.md` solo vio el comienzo, por salida truncada.
- **Resultado:** 3 hallazgos (0 altos, 0 medios, 2 bajos, 1 informativo). Ninguno es una regresión. C2 y C3, delegables, repiten S4 y S6: se conserva la fila de seguridad, que espera al dueño.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · duplica S5 · `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:104` La duda de «dos subshells» cuenta los paréntesis entre comillas o escapados (`closingParen`, líneas 25-32), así que un `(` y un `)` así la anulan. Escenario: `((echo \(); git push --force; (echo \)))`. El hook no opina, y bash 3.2 y zsh ejecutan la orden del medio. Con `((echo "("); git push --force; (echo ")"))` y con `x=$((echo "("); … ; (echo ")"))` tampoco opina, y la ejecuta bash. Es la forma 1 que el requerimiento, el delta («el paréntesis interior se cierra antes del final») y `standards/security.md` dan por cubierta. Es rebuscado; hay que elegir entre marcar la duda o declararlo como límite. | Baja | espera al dueño | Corregido: ba9b920, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| C2 · duplica S4 · `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:72` El `case` solo se detecta si delante hay palabras de `KEYWORDS`, y `time` o un `{` pegado se escapan. Escenario: `echo "$(time case x in x) git push --force;; esac)"` y `echo "$(true; {case x in x) git push --force;; esac})"`. El hook no opina y zsh ejecuta la orden; bash no. El delta dice que cualquier `case` dentro de `$( )` pregunta. La corrección debe tocar solo esta comprobación: añadir `time` a `KEYWORDS` cambiaría la lectura. Por el mismo motivo conviene mirar `nocorrect` y `repeat N` de zsh, que no probé. | Baja | delegable | Corregido: ba9b920, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| C3 · duplica S6 · `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:118-121` Dentro de comillas invertidas, una comilla simple o `$'` hace que el hook salte la comilla invertida de cierre. Escenario: ``echo `echo '`; git push --force`` (o con `$'`). El hook no opina y bash ejecuta el push; zsh no. Es pariente de la forma 5, queda fuera de las cinco y solo lo cubre la frase genérica «no es exhaustiva». La propuesta dice que lo rebuscado hallado en la revisión se declara como límite en `standards/security.md`, y ahí no está nombrado. | Info | delegable | Corregido: ba9b920, cerrado sumando preguntas (Diego, «si», 2026-12-22). |

- **Descartados:** ver `review-raw/1-codigo.md`.

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...4f8fe6c97794d50ac590a6f4341e6c8aeee8f4c2`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** ¿algo relaja `main`?, ¿quedan cubiertas las cinco formas?, ¿es cierta la redacción del límite?
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md` y `SKILL.md`.
- **Resultado:** 6 hallazgos (0 altos, 2 medios, 4 bajos). Ninguna relajación respecto de `main`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `agentes/claude-code/permisos/hooks/guard.mjs:147-154` Un `#` tras un espacio dentro de `${…}` sin comillas se toma por comentario y el hook salta el resto de la línea; para el shell es parte del patrón. La línea 151 ya conoce el caso, pero solo duda si además hay `<<`. Escenario (verificado): `x=${line%% #*}; git push --force` → hook `none`; bash y zsh ejecutan lo que sigue. Igual con `${l## # }`, `${x:-a #1}`, `echo ${x:+ #$x} && …` y `while read -r l; do l=${l%% #*}; done; …`. Con comillas (`"${line%% #*}"`) o con la orden en otra línea sí niega. **Probabilidad de aparecer sin querer: media**; es la forma habitual de quitar comentarios al leer un archivo. Fuera de las cinco formas. Propuesta: dudar ante cualquier `#` leído como comentario con `braces > 0`; pocas preguntas de más esperables, sin medir | Media | espera al dueño | Corregido: ba9b920, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S2 · `agentes/claude-code/permisos/hooks/guard.mjs:122-140` (y `:551`) Unas comillas dobles dentro de `"${…}"` cierran para el hook las de fuera; si contienen un apóstrofo, este abre una comilla simple que se traga el resto. El hook ya marca `nestedQuotes`, pero solo lo usa si la línea lleva `<<`. Escenario (verificado): `x="${s//"'"/}"; git push --force` → hook `none`; bash y zsh ejecutan lo que sigue. **Probabilidad: baja a media**; es una forma conocida de quitar apóstrofos. Con `${s//\'/}` o `"${s%%"#"*}"` sí niega. Fuera de las cinco formas. Propuesta: dudar con `nestedQuotes` también sin `<<`, al menos si después queda una comilla sin cerrar, midiendo antes las preguntas de más; o nombrarlo como límite | Media | espera al dueño | Corregido: ba9b920, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S3 · `agentes/claude-code/permisos/hooks/guard.mjs:43` y `:128-131` Familia 2 incompleta: dentro de comillas invertidas el shell quita una barra antes de ejecutar. (a) `substitutions()` salta la comilla invertida escapada dentro de aritmética, sin dudar. (b) Un `\$(` entre comillas dobles se vuelve `$(` y se ejecuta, pero el hook lo lee como texto. Escenarios (verificados): `` echo `echo $((\`git push --force\`))` `` y `` x=`echo "\$(git push --force)"` `` → hook `none`; bash y zsh ejecutan. (a) incumple el escenario «Dentro de comillas invertidas» del delta. **Probabilidad: muy baja en (a), baja en (b)**, por ejemplo al escapar de más un `$( )`. Propuesta: dudar también en `substitutions()` y ante `\$(` cuando `inBackticks` | Baja | espera al dueño | Corregido: ba9b920, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S4 · duplica C2 · `agentes/claude-code/permisos/hooks/guard.mjs:72` Familia 3 incompleta: `case` solo se reconoce si lo anterior de la orden son `KEYWORDS`, y no lo son `time`, `function f {` ni `repeat 1`. Escenario (verificado): `echo "$(function f { case x in x) git push --force;; esac; }; f)"` → hook `none`; zsh ejecuta, bash 3.2 no. Igual con `$(time case …)` y `$(repeat 1 case …)`. `f() { case …; }` sí pregunta. Incumple el escenario del delta «dentro de `$( )` hay un `case`». **Probabilidad: baja**; definir una función con `function` dentro de `$( )` es raro, y los otros dos casos más. Propuesta: dudar ante la palabra `case` en cualquier posición dentro de una sustitución (preguntaría también en `$(echo case)`, que hoy un test exige sin pregunta), o sumar esos prefijos | Baja | espera al dueño | Corregido: ba9b920, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S5 · duplica C1 · `agentes/claude-code/permisos/hooks/guard.mjs:25-32`, `:104` y `:44` Familia 1 incompleta. (a) `closingParen` cuenta los paréntesis entre comillas, y uno de texto puede hacer que dos subshells pasen por aritmética. (b) `substitutions()` se salta un `$((` anidado en otra aritmética, sin comprobar si son subshells. Escenarios (verificados): `((echo "("); git push --force; (echo ")"))` → hook `none`, bash 3.2 ejecuta y zsh no; `echo $(( $((echo a); (git push --force)) ))` → hook `none`, bash y zsh ejecutan. **Probabilidad: casi nula** en ambos. Propuesta: dudar en (b) ante un `$((` anidado que no cierre como aritmética, y en (a) si hay comillas dentro del `((`; o nombrarlos como límite | Baja | espera al dueño | Corregido: ba9b920, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S6 · duplica C3 · `agentes/claude-code/permisos/hooks/guard.mjs:118-121` Un apóstrofo suelto dentro de comillas invertidas se traga para el hook la comilla invertida de cierre y todo lo que sigue. bash cierra igual la sustitución, da error solo en ella y continúa. Escenario (verificado): `` echo `echo don't`; git push --force `` → hook `none`; bash 3.2 ejecuta, zsh no. Igual con `` echo "`echo don't`"; … ``. Es el mismo fallo de la forma 5, con una comilla en vez de un comentario. **Probabilidad: baja**; pide un error de escritura dentro de comillas invertidas, pero es un error fácil. Nula en zsh. Propuesta: dudar si, con `inBackticks`, el texto entre comillas simples contiene una comilla invertida sin escapar o la comilla no se cierra | Baja | espera al dueño | Corregido: ba9b920, cerrado sumando preguntas (Diego, «si», 2026-12-22). |

- **Descartados:** ver `review-raw/2-seguridad.md`.

## 3. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...9bc10efea9a6a3d7768cbb3fd9cca6d281b26bc3`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** las correcciones `4f8fe6c..9bc10ef`.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y «Reglas» de `SKILL.md`.
- **Resultado:** 2 hallazgos informativos. C5 repite S9: se conserva la fila de seguridad.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C4 · `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:43` Pregunta de más: toda aritmética con una comilla o `\` dentro pregunta, aunque no pueda ser dos subshells. Escenario (verificado; `main` no opina y la cabeza pregunta): `echo $(( $(wc -l < "$f") + 1 ))`, `n=$(( "$a" + 1 ))`, `echo $(( $(date +%s) - $(stat -f "%m" "$f") ))`, `total=$((total + $(echo "$x" \| wc -c)))`. **Probabilidad de aparecer sin querer: media-baja** (citar una variable dentro de `$( )` en aritmética es corriente, pero la medición de la tarea 1.4 da 1 pregunta nueva en 29 358 comandos). Cumple el delta («o dentro hay comillas o `\`»), así que afinarlo (por ejemplo, dudar solo si lo citado o escapado es un paréntesis) cambia lo especificado. Dejarlo como está es razonable. | Info | espera al dueño | Se deja como está: solo agrega una pregunta y cumple el delta (Diego, «de acuerdo», 2026-12-22). |
| C5 · duplica S9 · `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:89-91` (lista `BEFORE_CASE`, línea 291) Quedan dos prefijos de `case` sin detectar: `echo "$(coproc case x in x) CMD;; esac)"` y `echo "$(if [[ 1 ]] case x in x) CMD;; esac)"` (forma corta de zsh). Con `git push --force` como `CMD` el hook no opina; zsh ejecuta la orden y bash 3.2 no. El delta dice que cualquier `case` dentro de `$( )` pregunta. **Probabilidad de aparecer sin querer: casi nula.** Según la decisión del dueño sobre lo rebuscado, basta con declararlo como límite; la viñeta de `standards/security.md` ya dice que la lista no es exhaustiva. | Info | delegable | Se deja como está: límite nombrado en `standards/security.md`, como S9 (Diego, «de acuerdo», 2026-12-22). |

- **Descartados:** ver `review-raw/3-codigo.md`.

## 4. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...9bc10efea9a6a3d7768cbb3fd9cca6d281b26bc3`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** las correcciones `4f8fe6c..9bc10ef`.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md` y «Reglas» de `SKILL.md`.
- **Resultado:** 4 hallazgos (0 altos, 1 medio, 2 bajos, 1 informativo). Ninguna relajación; S1 a S6 cerrados en sus escenarios.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S7 · `agentes/claude-code/permisos/hooks/guard.mjs:169-176` Dentro de `[[ … ]]`, un `#` justo después de `(`, `)`, un `\|` o un espacio se toma por comentario y el hook salta el resto de la línea; para el shell es parte del patrón. La línea 173 ya conoce los corchetes, pero solo duda si además hay `<<`. Escenario (verificado): `while read -r l; do [[ $l =~ ^[[:space:]]*(#\|$) ]] && continue; done < /dev/null; git push --force` → hook `none`; bash 3.2 y zsh ejecutan lo que sigue. Igual con `[[ $l =~ ^(#\|$) ]] && …`, `[[ $l =~ (^\|[[:space:]])# ]]; …` y `[[ $x =~ ^(//\|#) ]]; …`; con `[[ $l == (#*\|) ]]` y `case a in (#*) …` solo zsh. Con el patrón entre comillas o la orden en otra línea no hay hueco. **Probabilidad de aparecer sin querer: media**: es la forma habitual de saltar comentarios y líneas vacías, pariente directa de S1, así que no la llamaría rebuscada. Propuesta: en la línea 173, dudar con `brackets > 0` sin exigir `<<`. En una copia temporal cerró las tres formas con `[[` que probé y no preguntó en 5 líneas corrientes; no cierra `case a in (#*)` (probabilidad baja, solo zsh). Falta medir las preguntas de más sobre comandos reales | Media | espera al dueño | Corregido: 06b32e4, cerrado sumando preguntas (Diego, «de acuerdo», 2026-12-22). |
| S8 · `agentes/claude-code/permisos/hooks/guard.mjs:576` La corrección de S2 solo duda si la línea lleva `'`, `#` o `<<`, pero un `(` entre comillas anidadas, dentro de `$( )`, también desvía la lectura: el hook lo cuenta como paréntesis abierto, no ve el cierre de `$( )` y toma lo que sigue como texto entre comillas. Escenario (verificado): `x="$(basename "${f%%"("*}")"; git push --force` → hook `none`; bash y zsh ejecutan. Igual con `"$(echo "${s//"("/}")"` y con la orden en la línea siguiente. Fuera de `$( )`, con `$( )` sin comillas externas o con `(` y `)` equilibrados, sí niega. **Probabilidad: baja**: pide quitar un `(` con comillas anidadas dentro de otra sustitución entre comillas. Propuesta: agregar `(` a la condición solo si la medición da pocas preguntas de más (toda línea con `$( )` lleva un `(`), o nombrarlo como límite | Baja | espera al dueño | Corregido: 06b32e4, cerrado sumando preguntas (Diego, «de acuerdo», 2026-12-22). |
| S9 · duplica C5 · `agentes/claude-code/permisos/hooks/guard.mjs:89-90` y `:291`; delta «Un `)` que puede no cerrar la sustitución» El delta dice que todo `case` dentro de `$( )` pregunta, y no es cierto con otros prefijos de zsh. Escenario (verificado): `echo "$(coproc case x in x) git push --force;; esac)"` → hook `none`; zsh ejecuta, bash 3.2 no. Igual con `if [[ a == a ]] case …`, `until [[ … ]] case …`, `{ … } always { case … }` y `for ((…)) case …` (o `for ((…)) { case … }`). La forma corriente `for ((…)); do case …` sí pregunta. **Probabilidad: casi nula**: son formas cortas de zsh que casi nadie escribe dentro de `$( )`. Propuesta, según el criterio del dueño: declararlo como límite y ajustar el delta y la viñeta a «un `case` al comienzo de una orden o tras los prefijos nombrados» | Baja | espera al dueño | Se deja como está: límite nombrado en `standards/security.md` y delta precisado (06b32e4) (Diego, «de acuerdo», 2026-12-22). |
| S10 · `openspec/changes/rq-064-hook-sustituciones/specs/agent-permissions/spec.md:11-12` El delta dice que dentro de comillas invertidas «otra comilla invertida escapada» pregunta siempre. Escenario (verificado): `` echo `echo '\`git push --force\`'` `` → hook `none`. Es inocuo: el shell la trata como texto y no ejecuta nada. **Probabilidad: baja, y sin daño.** Propuesta: precisar «escapada fuera de comillas simples» en el delta, o dejarlo | Info | espera al dueño | Corregido: 06b32e4, frase del delta precisada (Diego, «de acuerdo», 2026-12-22). |

- **Descartados:** ver `review-raw/4-seguridad.md`.

## 5. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `9bc10efea9a6a3d7768cbb3fd9cca6d281b26bc3...5ebd3c3de5587182be8e858c93ed6eeb58585546`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** solo el último arreglo (S7 y S8), rango acordado con Diego («de acuerdo», 2026-12-22).
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `SKILL.md`.
- **Resultado:** 1 hallazgo informativo. Ninguna relajación.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C6 · `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-064-hook-sustituciones/tasks.md:9` No encontré anotada la medición sobre comandos reales después de 06b32e4, que amplía las preguntas (`#` dentro de `[…]` sin `<<`, y `(` con comillas anidadas). La cifra registrada (29 358 comandos, 1 pregunta nueva) es la de la tarea 1.4, anterior. Escenario: `proposal.md:19` dice que las preguntas nuevas se miden antes de cerrar, y S7 quedó con «Falta medir»; revisé `tasks.md`, `design.md`, `review.md` y los mensajes de commit del rango, y ninguno trae una cifra del hook de la cabeza. Corrección: repetir la medición y anotarla. | Info | delegable | Corregido (delegado): la medición sobre 29 394 comandos (0 menos estrictos, 1 pregunta nueva) quedó anotada en la tarea 1.4; `npm run check` en verde sobre ese código. |

- **Descartados:** ver `review-raw/5-codigo.md`.

## 6. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `9bc10efea9a6a3d7768cbb3fd9cca6d281b26bc3...5ebd3c3de5587182be8e858c93ed6eeb58585546`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** solo el último arreglo (S7 y S8), rango acordado con Diego («de acuerdo», 2026-12-22).
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md` y «Reglas» de `SKILL.md`.
- **Resultado:** 1 hallazgo bajo. Ninguna relajación; S7 y S8 cerrados en sus escenarios.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S11 · `agentes/claude-code/permisos/hooks/guard.mjs:173` (la cuenta de `brackets`, al final de `scan`); delta «`${…}` que el hook puede leer como texto» y viñeta RQ-064 de `standards/security.md` Un `]` literal sin escapar resta de la cuenta, pero su `\[` no suma. Con dos `]` de más, el hook cree que `[[` ya cerró y vuelve a leer el `#` como comentario. Escenario (verificado): `[[ $l =~ ^\[[^]]*](#\|$) ]]; git push --force` → hook `none`; bash 3.2 y zsh 5.9 ejecutan lo que sigue. Igual con `[[ $l =~ ^[[:space:]]*\[([^]]+)][[:space:]]*(#.*)?$ ]] && …` (cabecera de un `.ini` con comentario al final). Si el `]` va escapado (`\]`), o con `[a-z]+` en vez de `[^]]+`, sí pregunta. No es regresión: la base tampoco opinaba. **Probabilidad de aparecer sin querer: baja**; pide a la vez una clase `[^]…]`, un `]` literal sin escapar y un `#` al comienzo de un grupo, en la misma línea que la orden. Las dos frases dicen que un `#` leído como comentario dentro de `[…]` pregunta, y aquí no es así. Propuesta, según el criterio del dueño sobre lo rebuscado: nombrarlo como límite en la viñeta («ni con más `]` que `[` antes del `#`»). Alternativa: dudar ante un `#` leído como comentario si la orden actual empieza por `[[` y aún no llegó la palabra `]]`, midiendo antes las preguntas de más | Baja | espera al dueño | Se deja como está: límite nombrado en `standards/security.md` (Diego, «si», 2026-12-23). |

- **Descartados:** ver `review-raw/6-seguridad.md`.
