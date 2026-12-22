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
