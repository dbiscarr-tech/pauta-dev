# Revisiones de RQ-063

Registro de las revisiones del change y de la decisión sobre cada hallazgo. Ningún hueco es una regresión: en `main` el hook tampoco opina en esos casos.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...c97dc5341609893f6616119a55f97b1f916311f5`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** hook, tests, estándar y change.
- **Anexos leídos:** los que nombró la lente.
- **Resultado:** 7 hallazgos (3 altos, 1 bajo, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · duplica S3 · `agentes/claude-code/permisos/hooks/guard.mjs:124,186` `<<` dentro de `${…}` con comillas anidadas no se marca: las llaves dentro de `"…"` no se cuentan. Escenario (verificado): `echo "${x:-"<<E "}"`, línea `rm -rf …`, línea `E`. El hook no opina; bash y zsh ejecutan la línea del medio. El hook toma `<<E ` como apertura fuera de comillas y lee el `rm` como cuerpo. Incumple el escenario del delta «`<<` dentro de `${…}`» | Alta | espera al dueño | Corregido: a16bd89, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| C2 · duplica S1 · `guard.mjs:141-145` Un heredoc dentro de comillas invertidas con una línea del cuerpo que lleva otra comilla invertida no se marca: el shell cierra la sustitución antes de leer el cuerpo. Escenario (verificado): ``x=`cat <<'EOF'``, línea ``a`; rm -rf …``, línea `EOF`. El hook no opina; bash y zsh ejecutan el `rm`. También con ``EOF`; rm -rf …`` como primera línea del cuerpo. Sin comillas en el delimitador (`<<EOF`), el caso que probé sí pregunta | Alta | espera al dueño | Corregido: a16bd89, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| C3 · `guard.mjs:141-153` Dentro de `$( )`, una línea «EOF );» (delimitador, espacio y paréntesis) no cuenta como «parecida»: solo se miran `trim()===delimiter` y el prefijo `EOF)`. Escenario (verificado en bash 3.2, con y sin comillas): `x=$(cat <<'EOF'`, línea `EOF ); rm -rf …`, línea `EOF`, línea `)`. El hook no opina y bash ejecuta; zsh no. En bash 5 no está probado. El delta pide preguntar ante una línea que solo se le parece | Alta | espera al dueño | Corregido: a16bd89, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| C4 · `openspec/changes/rq-063-hook-heredoc/tasks.md` (3.4) El tipo «metodología o contenido» pide probar con `ia_dev setup` y `doctor` en un home desechable (`method-change-types.md`), y la evidencia solo prueba el hook contra bash y zsh. Escenario: la tarea queda marcada sin esa verificación del punto 4 | Baja | delegable | Corregido (delegado): `setup` y `doctor` en un home desechable, sin diferencias; evidencia en 3.4 |
| C5 · `standards/security.md:48` La viñeta nueva no tiene ancla en `src/content.test.ts`, aunque `design.md` (Estándares) dice que se verifica con esas anclas. Escenario: se borra la viñeta y `npm run check` sigue verde. Además, con C1 a C3 la viñeta promete más de lo que el hook hace | Info | delegable | Corregido (delegado): ancla en `src/content.test.ts`; lo que promete la viñeta se decide en S7 |
| C6 · `src/claude-permissions.test.ts:442-462` Ningún caso dudoso cubre la rama `guard.mjs:149` (cierre `EOF)` con sangría dentro de `$( )`). Escenario: se quita esa línea y los casos listados siguen preguntando o sin opinar igual (por lectura del código, sin mutación ejecutada) | Info | delegable | Corregido (delegado): caso `EOF)` con sangría en los tests |
| C7 · `guard.mjs:188` `design.md` dice que las palabras sueltas `{`, `[` y `[[` no cuentan, pero el código cuenta todo `[` y el contador no se reinicia al acabar la orden. Escenario (verificado): `echo [ ; cat <<EOF` … `EOF` pregunta. Solo agrega preguntas | Info | delegable | Corregido (delegado): `design.md` dice lo que hace el código |

- **Verificación de lo delegado:** `npm run check` en verde (357 tests) y `setup` más `doctor` en un home desechable.

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...c97dc5341609893f6616119a55f97b1f916311f5`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** que no relaje nada y qué heredocs siguen sin pregunta (bash 3.2 y zsh 5.9). Sin aprobaciones que verificar.
- **Anexos leídos:** los que nombró la lente.
- **Resultado:** 7 hallazgos (2 altos por duplicar código, 4 medios, 1 bajo). Ninguna relajación.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · duplica C2 · `guard.mjs:135` Dentro de comillas invertidas el shell busca primero la comilla de cierre y el hook lee más allá. Escenario: ``x=`cat <<'E'⏎a`⏎echo MARK⏎E`` → `none`; bash y zsh ejecutan. | Alta | espera al dueño | Corregido: a16bd89, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S2 · `guard.mjs:148` Dentro de `$( )`, `E)` se da por cierre seguro y zsh no cierra ahí. Escenario: `x=$(cat <<'E'⏎E)⏎'⏎E⏎)⏎echo MARK⏎# '` → `none`; zsh ejecuta. | Media | espera al dueño | Corregido: a16bd89, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S3 · duplica C1 · `guard.mjs:96` Una `${` abierta dentro de comillas dobles no se cuenta y un `<<` de texto pasa por heredoc. Escenario: `: "${u:-" <<E "}"⏎echo MARK⏎E` → `none`; bash y zsh ejecutan. | Alta | espera al dueño | Corregido: a16bd89, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S4 · `guard.mjs:133` Un salto de línea dentro de `${…}` después de `<<` mueve el inicio del cuerpo. Escenario: `cat <<'E' ${u:-⏎E⏎}⏎'⏎E⏎echo MARK⏎# '` → `none`; bash y zsh ejecutan. | Media | espera al dueño | Corregido: a16bd89, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S5 · `guard.mjs:113` Un `#` que para el shell no es comentario oculta el heredoc que sigue. Escenario: `cat ${u:- #} <<'E'⏎'⏎E⏎echo MARK⏎# '` → `none`; bash y zsh ejecutan. Igual con `<(true)#`. | Media | espera al dueño | Corregido: a16bd89, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S6 · `guard.mjs:167` Un `<<` partido por una continuación de línea no se detecta. Escenario: `cat <\⏎<'E'⏎'⏎E⏎echo MARK⏎# '` → `none`; bash ejecuta. | Media | espera al dueño | Corregido: a16bd89, cerrado sumando preguntas (Diego, «si», 2026-12-22). |
| S7 · `standards/security.md:49` La viñeta nueva y el `design.md` no dicen que la regla solo vale cuando el hook reconoce el `<<`; S1 a S6 no figuran como límite. Escenario: quien la lee cree que pregunta ante todo heredoc no corriente. | Baja | espera al dueño | Corregido: a16bd89, anotado como límite en `standards/security.md` (Diego, «si», 2026-12-22). |

- **Fuera de alcance:** cuatro formas sin heredoc, en `review-raw/2-seguridad.md`.
- **Verificación de lo corregido:** `npm run check` en verde (357 tests); sobre 29 016 comandos reales, 0 menos estrictos y 2 preguntas nuevas. Las cuatro formas sin heredoc van en un requerimiento aparte y el push espera a su arreglo (Diego, «si», 2026-12-22).

## 3. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...cc880c0ade3416cd1dd4befa3003c414bf0a65fb`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** segunda ronda, sobre lo corregido.
- **Anexos leídos:** los que nombró la lente.
- **Resultado:** 2 hallazgos (1 alto, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C8 · `agentes/claude-code/permisos/hooks/guard.mjs:128-132` La rama nueva para un `<<` partido por una continuación cambia la lectura, además de marcar la duda: mete `<` como palabra de la orden. Si el `<<` partido va antes del programa, el programa pasa a ser `<` y se pierde la negación. Escenario (verificado): `<\⏎<E rm -rf /tmp/x⏎E`, `<\⏎< f rm -rf /tmp/x`, `<\⏎< f git push --force` y `git <\⏎< f push -f` daban `deny` en 99dc48c y en c97dc53, y en HEAD dan `ask`. bash 3.2 ejecuta la orden de esa forma (probado con `echo`); zsh da error de sintaxis. Rompe el requisito («nunca niega menos que antes»), el delta («NO DEBE quitar... una negación») y la decisión de `design.md` «Marcar la duda, sin cambiar la lectura». La regresión entró en a16bd89. El caso de prueba `cat <\⏎<'E'` no la detecta, y la medición de «0 menos estrictos» sobre comandos reales no contiene la forma | Alta | espera al dueño | Corregido: b86ebdf, se marca la duda sin cambiar la lectura (Diego, «so», leído como «sí», 2026-12-22) |
| C9 · `guard.mjs:177` (y `:171-173`) Las reglas nuevas preguntan en heredocs que el shell lee bien. Escenario (verificado en el hook, antes sin opinión): `git commit -m "$(cat <<'EOF'⏎fix: x⏎⏎EOF handling (heredoc)⏎EOF⏎)"`; `x=$(python3 - <<'PY'⏎PYTHONPATH = os.environ.get('P')⏎PY⏎)`; `(cat <<'E'⏎E.g. (this)⏎E⏎)`; y `x=$(cat <<EOF⏎y⏎EOF)⏎cat <<EOF⏎z⏎EOF`. En bash 3.2, una línea con paréntesis equilibrados (`PYTHONPATH = get("P"); echo RAN`) no cerró el heredoc; `PYx); echo RAN` sí. Propuesta: dejarlo como está, porque la regla de `:177` es la declarada en `design.md`, exige que la línea empiece por el delimitador (poco frecuente), solo agrega preguntas y afinarla cambiaría el comportamiento descrito | Info | delegable | Se deja como está: es la regla declarada en `design.md` y solo agrega preguntas en formas poco frecuentes |

## 4. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...cc880c0ade3416cd1dd4befa3003c414bf0a65fb`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** segunda ronda, sobre lo corregido.
- **Anexos leídos:** los que nombró la lente.
- **Resultado:** 3 hallazgos (2 medios, 1 bajo). Las formas rebuscadas sin numerar, en `review-raw/4-seguridad.md`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S8 · `agentes/claude-code/permisos/hooks/guard.mjs:201-205` (y `:78`) Un heredoc abierto en `<( )` o `>( )` que se cierra en la misma línea no deja duda: el hook toma las líneas siguientes como cuerpo, pero el shell las ejecuta como órdenes. La comprobación de `:78` solo cubre `$( )` y comillas invertidas, porque `<(` se lee como un `(` corriente. Escenario (verificado): `diff <(cat <<'EOF') b⏎rm -rf zz⏎EOF` → hook `none`; bash y zsh ejecutan la línea del medio. Igual con `done < <(cat <<'EOF')`, `tee >(cat <<'EOF')` y `f() { cat <(cat <<E); }`. **Probabilidad de aparecer sin querer: media**; es una forma natural de comparar un texto con un archivo, y se ejecuta el propio texto. Corrección: dudar si al cerrar el `)` de un `<(` o `>(` queda pendiente un heredoc abierto dentro. El subshell `(cat <<'EOF')⏎…` sí se lee bien y no debe preguntar. | Media | espera al dueño | Corregido: b86ebdf, cerrado sumando preguntas (Diego, «so», leído como «sí», 2026-12-22) |
| S9 · `agentes/claude-code/permisos/hooks/guard.mjs:176-177` C3 se cerró solo para líneas que empiezan por el delimitador. bash 3.2 cierra `$( )` o `<( )` con cualquier `)` sin pareja del cuerpo, también con el delimitador entre comillas, y ejecuta el resto del cuerpo. Escenario (verificado): `MSG=$(cat <<'EOF'⏎1) uno⏎rm -rf zz⏎EOF⏎)` → hook `none`; bash 3.2 ejecuta, zsh no. Igual con `:)`, `a) b` y `cat <(cat <<'E'⏎foo )⏎…`. **Probabilidad de aparecer sin querer: alta donde el shell sea bash 3.2** (el `/bin/bash` de macOS), porque basta una lista numerada; nula en zsh. No ocurre dentro de comillas dobles: `git commit -m "$(cat <<'EOF' …)"` no ejecutó nada. Corrección: dudar si, dentro de `$( )` o `<( )` sin comillas dobles, una línea del cuerpo lleva un `)` sin su `(`. Antes de cerrar, repetir la medición de 1.3, porque la forma es común. | Media | espera al dueño | Corregido: b86ebdf, cerrado sumando preguntas (Diego, «so», leído como «sí», 2026-12-22) |
| S10 · `agentes/claude-code/permisos/hooks/guard.mjs:137-142` Un `<<` dentro de una lista de bash, `x=( … )`, se lee como heredoc. Para bash es un error de sintaxis, tras el cual sigue con la línea siguiente. Escenario (verificado): `files=(a <<EOF⏎rm -rf zz⏎EOF⏎)` → hook `none`; bash 3.2 ejecuta, zsh no. **Probabilidad: muy baja**; la línea ya es errónea. Se puede declarar como límite, o dudar ante un `<<` tras `=(`. | Baja | espera al dueño | Se deja como está: límite nombrado en `standards/security.md` (Diego, «so», leído como «sí», 2026-12-22) |
- **Verificación de lo corregido:** `npm run check` en verde (357 tests); 29 067 comandos reales, 0 menos estrictos y 2 preguntas nuevas.

## 5. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...b9b97a2b9c7e2d2a96ddd0d547fc28a4e9786358`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** tercera ronda, solo `cc880c0..b9b97a2`.
- **Anexos leídos:** los que nombró la lente.
- **Resultado:** sin hallazgos; C8 comprobado como corregido y 300 000 entradas aleatorias sin casos menos estrictos.

## 6. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...b9b97a2b9c7e2d2a96ddd0d547fc28a4e9786358`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** tercera ronda, solo `cc880c0..b9b97a2`.
- **Anexos leídos:** los que nombró la lente.
- **Resultado:** 3 hallazgos (1 medio, 2 bajos). Nada menos estricto que `main`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S11 · `agentes/claude-code/permisos/hooks/guard.mjs:183` La exención de `$( )` puesto directamente entre comillas dobles (`directlyQuoted`) no es segura en bash 3.2: un `)` sin pareja en el cuerpo seguido de una `"` suelta corta la sustitución y bash ejecuta el resto del cuerpo. Escenario (verificado): `git commit -m "$(cat <<'EOF'⏎1) pantalla de 5" ok⏎rm -rf zz⏎EOF⏎)"` → hook sin opinión; bash 3.2 ejecuta la línea del medio, zsh no. Igual con `1) uno⏎2) pantalla de 5"`. No ocurre con `1) "uno" dos` ni con la `"` suelta antes del `)`. Contradice la excepción de `design.md` («salvo en el `$( )` puesto directamente entre comillas dobles») y lo que afirmó S9 («No ocurre dentro de comillas dobles»). **Probabilidad de aparecer sin querer: baja**, porque pide a la vez un `)` sin pareja y una `"` desparejada después, pero en la forma más usada para mensajes de commit; nula en zsh. Opciones: declararlo como límite y corregir la frase de `design.md`, o dudar en ese contexto cuando el cuerpo lleva un `)` sin pareja y alguna `"` (esto último no lo probé; habría que repetir la medición sobre comandos reales) | Media | espera al dueño | Se deja como está: límite nombrado en `standards/security.md` (Diego, «si», 2026-12-22) |
| S12 · `agentes/claude-code/permisos/hooks/guard.mjs:186` La cuenta de paréntesis mira las comillas abiertas línea por línea, pero bash las arrastra entre líneas: un `(` que bash ve entre comillas se cuenta y tapa el `)` que cierra. Escenario (verificado): `x=$(cat <<'E'⏎it's one step⏎(see the doc⏎that isn't done)⏎rm -rf zz⏎E⏎)` → hook sin opinión; bash 3.2 ejecuta, zsh no. **Probabilidad: baja**; pide dos apóstrofos en líneas distintas con un paréntesis que cruza líneas, sin comillas dobles alrededor. Opciones: declararlo como límite, o recordar la comilla abierta durante todo el cuerpo en vez de por línea. Probé esto último en una copia y pregunta en los dos casos en que lo probé, pero no medí las preguntas de más | Baja | espera al dueño | Se deja como está: límite nombrado en `standards/security.md` (Diego, «si», 2026-12-22) |
| S13 · `agentes/claude-code/permisos/hooks/guard.mjs:219` Un `<(` partido por una continuación no se reconoce como sustitución de proceso, porque solo se mira el carácter anterior al `(`. Escenario (verificado): `cat <\⏎(cat <<'E')⏎rm -rf zz⏎E` → hook sin opinión; bash 3.2 ejecuta, zsh no. **Probabilidad: casi nula**; nadie parte ahí la línea. Propuesta: tratarlo como límite, según la decisión del dueño sobre formas rebuscadas | Baja | espera al dueño | Se deja como está: límite nombrado en `standards/security.md` (Diego, «si», 2026-12-22) |

## Confirmación del dueño

Diego confirmó el 2026-12-22 («si») que su «so» anotado en C8, S8, S9 y S10 era un «sí».
