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
