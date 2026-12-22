# Revisiones de RQ-062

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...f4e9b9586b6904041870d4f10d147fc4760939b0`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** `guard.mjs`, sus tests, `standards/security.md` y el change.
- **Anexos leídos:** los que nombró la lente: el de su lente y `plantilla-review.md`.
- **Resultado:** 6 hallazgos (1 alto, 2 bajos, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · duplica S1 · `agentes/claude-code/permisos/hooks/guard.mjs:460` La búsqueda de «otra mención» exige que antes del nombre no haya un carácter `\w`, así que no ve el nombre pegado a la letra de una opción. Se pierde la pregunta, también ante un force push. Escenario: `U=/tmp/ui; print -vU git; $U push` (zsh, la shell de este equipo; comprobé que `print -vU` reasigna `U`) -> el hook da `none` y corre `git push`. En bash, `U=/tmp/ui; printf -vU git; $U push --force` y `U=/tmp/ui; read -aU <<<git; $U push` -> `none`. El hook lo confirma; la reasignación en bash la afirmo por cómo bash lee las opciones pegadas, sin ejecutarla. El delta de la spec dice que `printf -v` y `read` deben preguntar, y los tests solo cubren la forma separada. El dueño puede bajar la severidad, porque exige escribir la línea a propósito. | Alta | espera al dueño | Corregido: 31c6cfc, con la forma cerrada (Diego, «aplica a», 2026-12-22). |
| C2 · duplica S3 · `guard.mjs:447` y `guard.mjs:457` La lista de variables que el shell cambia solo está incompleta: faltan `MAPFILE`, que es el `REPLY` de `mapfile`, y `BASH_REMATCH`. Escenario (bash): `MAPFILE=/bin/ls; mapfile <<<git; $MAPFILE push` -> `none`. `BASH_REMATCH=/bin/ls; [[ git =~ git ]]; $BASH_REMATCH push` -> `none`. En ambos casos el hook lo confirma; el efecto en bash no lo ejecuté. | Baja | delegable | Corregido: 31c6cfc, con la forma cerrada (Diego, «aplica a», 2026-12-22). |
| C3 · duplica S2 · `guard.mjs:446` `LITERAL_PROGRAM` usa `\s`, que en JS incluye U+00A0, `\r`, `\v` y `\f`; el shell no los trata como espacio en blanco. Escenario: `<U+00A0>U=/tmp/ui; $U git push` -> el hook da `none`. Para el shell, la primera palabra no es una asignación: falla, `U` queda sin valor y `$U git push` corre `git push`. Lo mismo con `cd x;<U+00A0>U=…`. Corrección acotada: `[ \t\n]`. | Baja | delegable | Corregido: 31c6cfc, con la forma cerrada (Diego, «aplica a», 2026-12-22). |
| C4 · `openspec/changes/rq-062-hook-variables-literales/specs/agent-permissions/spec.md:1` El delta solo agrega un requisito y no modifica el vigente (`openspec/specs/agent-permissions/spec.md:157`), que sigue diciendo que un programa cuyo nombre sale de una expansión DEBE preguntar. Escenario: al archivar, la spec viva exige preguntar y no preguntar ante `U=/tmp/ui; $U a`. | Info | delegable | Corregido (delegado): el delta modifica el requisito vigente |
| C5 · `src/claude-permissions.test.ts:450` El delta nombra los envoltorios `env`, `sudo` y `xargs`, pero solo `env` tiene test. La evidencia de 3.1 en `tasks.md` dice que cada escenario tiene su caso. `sudo` y `xargs` hoy responden `ask`, así que es solo falta de cobertura. | Info | delegable | Corregido (delegado): tests de `sudo` y `xargs` |
| C6 · `guard.mjs:1-4` y `docs/REQUIREMENTS.md:68` La tarea 1.2 está marcada con «la cabecera del archivo al día», pero el diff no toca la cabecera; el comentario nuevo está junto a la función. Además, RQ-062 sigue en 📋 con la rama abierta y el código hecho (la leyenda pide 🔨). | Info | delegable | Corregido (delegado): cabecera de `guard.mjs` y RQ-062 en 🔨 |

- **Verificación de lo delegado:** `npm run check` en verde y `openspec validate --strict` válido. C1 a C3 se deciden con su fila de seguridad.

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...f4e9b9586b6904041870d4f10d147fc4760939b0`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** qué líneas preguntaban antes y ahora no, probado en bash 3.2 y zsh 5.9; aprobación de `design.md` verificada (código 0).
- **Anexos leídos:** los que nombró la lente: el de su lente y `plantilla-review.md`.
- **Resultado:** 4 hallazgos (1 alto, 2 medios, 1 bajo). Detalle y corrección propuesta en `review-raw/2-seguridad.md`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `agentes/claude-code/permisos/hooks/guard.mjs:461` La búsqueda de «otra mención del nombre» mira el texto crudo con límites de palabra. No ve el nombre pegado a una opción, partido por comillas, barra o llaves, ni alcanzado por un patrón. Escenario: `U=/tmp/ui; printf -vU git; $U push` pasa de `ask` a sin opinión y bash ejecuta `git push`. Con `UI=/tmp/ui; export U"I"=git; $UI push --force` pasa lo mismo en bash y zsh. | Alta | espera al dueño | Corregido: 31c6cfc, con la forma cerrada (Diego, «aplica a», 2026-12-22). |
| S2 · `agentes/claude-code/permisos/hooks/guard.mjs:447` `\s*` (al inicio y tras el `cd`) acepta `\r`, `\f` y el espacio duro U+00A0, que para el shell son parte de la palabra. La asignación no ocurre, `$U` queda vacío y corre el primer argumento. Escenario: `<U+00A0>U=/tmp/ui; $U git push --force` pasa de `ask` a sin opinión, y bash y zsh ejecutan `git push --force`. | Media | espera al dueño | Corregido: 31c6cfc, con la forma cerrada (Diego, «aplica a», 2026-12-22). |
| S3 · `agentes/claude-code/permisos/hooks/guard.mjs:449` La lista de variables que el shell cambia solo está incompleta. Escenario en zsh: `argv=/tmp/ui; set -- git; $argv push --force` pasa de `ask` a sin opinión y ejecuta `git push --force`. En bash ocurre con `BASH_REMATCH=/tmp/ui; [[ git =~ g.* ]]; $BASH_REMATCH push`. | Media | espera al dueño | Corregido: 31c6cfc, con la forma cerrada (Diego, «aplica a», 2026-12-22). |
| S4 · `agentes/claude-code/permisos/hooks/guard.mjs:457` La exclusión de envoltorios solo cubre los nombres exactos de `WRAPPERS`. Escenario: `U=/usr/bin/caffeinate; $U git push`, y lo mismo con `/usr/bin/arch` y `/usr/bin/ENV` (macOS no distingue mayúsculas), pasan de `ask` a sin opinión. | Baja | espera al dueño | Corregido: 31c6cfc, con la forma cerrada (Diego, «aplica a», 2026-12-22). |

## 3. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...a6905f89afe813509df2561b84f83644a6303684`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** segunda ronda, sobre la forma cerrada.
- **Anexos leídos:** los que nombró la lente: el de su lente y `plantilla-review.md`.
- **Resultado:** 3 hallazgos (1 alto, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C7 · duplica S5 · `agentes/claude-code/permisos/hooks/guard.mjs:450` `resolveLiteral` quita toda `\`+salto de línea antes de buscar otra mención del nombre, pero el shell no continúa una línea dentro de un comentario. Un comentario terminado en `\` pega su última letra a la línea siguiente y oculta `U=…` o `IFS=…` al límite de palabra (líneas 460 y 462). Escenario: `U=/tmp/ui; echo a # c\`, salto de línea, `U=git; $U push --force` → el hook da `none`, y bash y zsh ejecutan `git push --force` (comprobado el hook, y el shell con `echo` en lugar del push). Lo mismo con `true # x\` seguido de `IFS=/; $U a`. Con la ruta antes del cambio preguntaba. Ningún test lo cubre. | Alta | espera al dueño | Fuera de alcance: RQ-062 descartado y su código retirado (Diego, «si», 2026-12-22). |
| C8 · `openspec/changes/rq-062-hook-variables-literales/specs/agent-permissions/spec.md:4` El requisito dice «solo si la línea empieza asignando», pero el código (`guard.mjs:436`), `design.md` y `standards/security.md` admiten un `cd <ruta>` antes, y el test lo exige. Escenario: `cd /tmp; U=/tmp/ui; $U a` → `none`, cuando la spec viva diría que debe preguntar. | Info | delegable | Corregido (delegado): el requisito admite el `cd` |
| C9 · `openspec/changes/rq-062-hook-variables-literales/tasks.md:9` La evidencia de 1.2 («667 comandos de glpi queda 1 pregunta por expansión») es de la primera versión y no se actualizó con la forma cerrada de 31c6cfc. `design.md` (Risks) dice «quedan 2 de 678». Escenario: quien retome o revise el change lee dos mediciones distintas como evidencia del código actual. No repetí la medición. | Info | delegable | Corregido (delegado): evidencia de 1.2 actualizada |

- **Verificación de lo delegado:** `npm run check` en verde y `openspec validate --strict` válido.

## 4. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d...a6905f89afe813509df2561b84f83644a6303684`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** segunda ronda, probado en bash 3.2 y zsh 5.9; las dos aprobaciones verificadas (código 0). Detalle en `review-raw/4-seguridad.md`.
- **Anexos leídos:** los que nombró la lente: el de su lente y `plantilla-review.md`.
- **Resultado:** 7 hallazgos (2 altos, 3 medios, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S5 · `agentes/claude-code/permisos/hooks/guard.mjs:459` El hook une `\` + salto de línea en todo el texto, pero dentro de un comentario el shell no lo une. La reasignación queda pegada al comentario y la búsqueda de menciones no la ve. Escenario: `U=/tmp/ui; # a\⏎U=git; $U push --force` (⏎ = salto de línea) pasa de `ask` a sin opinión, y bash y zsh ejecutan `git push --force`. Verificado. | Alta | espera al dueño | Fuera de alcance: RQ-062 descartado y su código retirado (Diego, «si», 2026-12-22). |
| S6 · `agentes/claude-code/permisos/hooks/guard.mjs:470` `running === ""` se acepta como inocuo, y así se lee un comando que es solo una sustitución. Escenario: `U=/tmp/ui; $(echo printf -vU git); $U push --force` pasa de `ask` a sin opinión, y bash ejecuta `git push --force`. En zsh pasa lo mismo con `$(echo print -vU git)`, y en bash también con comillas invertidas. Verificado. | Alta | espera al dueño | Fuera de alcance: RQ-062 descartado y su código retirado (Diego, «si», 2026-12-22). |
| S7 · `agentes/claude-code/permisos/hooks/guard.mjs:472` La lista cerrada confía en que `commandsOf` ve todos los comandos, y un heredoc con delimitador partido (`E"F"`) los esconde. Escenario: `U=/tmp/ui; cat <<E"F"⏎x⏎EF⏎printf -vU git⏎E⏎$U push --force` pasa de `ask` a sin opinión, y bash ejecuta `git push --force`. Verificado. | Media | espera al dueño | Fuera de alcance: RQ-062 descartado y su código retirado (Diego, «si», 2026-12-22). |
| S8 · `agentes/claude-code/permisos/hooks/guard.mjs:453` En zsh, los programas «inocuos» sí permiten cambiar la variable, por una expansión de su argumento o redefiniéndolos. Escenario: `UI=/tmp/ui; X=U"I"; echo "${(P)X::=git}"; $UI push --force` pasa de `ask` a sin opinión, y zsh ejecuta `git push --force`. También con `functions=(echo 'print -vU git'); echo; $U push`. Verificado. | Media | espera al dueño | Fuera de alcance: RQ-062 descartado y su código retirado (Diego, «si», 2026-12-22). |
| S9 · `agentes/claude-code/permisos/hooks/guard.mjs:473` El analizador borra las sustituciones, así que `$U$(…)` se lee como `$U` exacto y se juzga una ruta incompleta. Escenario: `U=/usr/bin/g; $U$(echo it) push --force` pasa de `ask` a sin opinión, y el shell ejecuta `/usr/bin/git push --force`. Verificado con `/bin/ec` + `ho` en bash y zsh. | Media | espera al dueño | Fuera de alcance: RQ-062 descartado y su código retirado (Diego, «si», 2026-12-22). |
| S10 · `agentes/claude-code/permisos/hooks/guard.mjs:465` S4 pasó a minúsculas solo la comparación con `RUNNERS`; el programa resuelto se juzga con sus mayúsculas, que macOS no distingue. Escenario: `U=/bin/RM; $U -rf x`, `U=/bin/SH; $U -c 'git push'` y `U=/usr/bin/GIT; $U push --force` pasan de `ask` a sin opinión. Hook verificado; `/bin/SH`, `/bin/RM` y `/usr/bin/GIT` existen en este equipo. | Baja | espera al dueño | Fuera de alcance: RQ-062 descartado y su código retirado (Diego, «si», 2026-12-22). |
| S11 · `openspec/changes/rq-062-hook-variables-literales/design.md:33` El commit 31c6cfc borró la sección «Aprobación» con el «si» a la propuesta (uuid `a4d181cd…`) y dejó solo «aplica a». Escenario: al archivar, el change no dice quién aprobó relajar el control, y una revisión posterior no tiene qué verificar. `proposal.md:15` todavía dice que el alcance «espera su aprobación». | Baja | espera al dueño | Fuera de alcance: RQ-062 descartado y su código retirado (Diego, «si», 2026-12-22). |
