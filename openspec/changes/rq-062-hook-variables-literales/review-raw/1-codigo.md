Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..f4e9b9586b6904041870d4f10d147fc4760939b0

**Lente:** código. **Modelo que responde:** `claude-sonnet-5-6`. **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los 2 commits. La sesión es independiente (contexto limpio). Modo sin pausas inactivo.

**Alcance:** `agentes/claude-code/permisos/hooks/guard.mjs` (`resolveLiteral` y `decide`), `src/claude-permissions.test.ts`, `src/content.test.ts`, `standards/security.md`, `docs/REQUIREMENTS.md` y el change `rq-062-hook-variables-literales`.

**Comprobaciones:**
- `node --test src/claude-permissions.test.ts src/content.test.ts` da 74 de 74. No corrí `npm run check` completo.
- Pasé líneas de prueba al hook como datos.
- Los casos con «-> none» de la tabla se preguntaban antes del cambio, porque `$U` contaba como programa oculto. Eso lo deduzco del código de `program()`; no corrí la versión base.

**Resultado:** 6 hallazgos (1 alto, 0 medios, 2 bajos, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `agentes/claude-code/permisos/hooks/guard.mjs:460` La búsqueda de «otra mención» exige que antes del nombre no haya un carácter `\w`, así que no ve el nombre pegado a la letra de una opción. Se pierde la pregunta, también ante un force push. Escenario: `U=/tmp/ui; print -vU git; $U push` (zsh, la shell de este equipo; comprobé que `print -vU` reasigna `U`) -> el hook da `none` y corre `git push`. En bash, `U=/tmp/ui; printf -vU git; $U push --force` y `U=/tmp/ui; read -aU <<<git; $U push` -> `none`. El hook lo confirma; la reasignación en bash la afirmo por cómo bash lee las opciones pegadas, sin ejecutarla. El delta de la spec dice que `printf -v` y `read` deben preguntar, y los tests solo cubren la forma separada. El dueño puede bajar la severidad, porque exige escribir la línea a propósito. | Alta | espera al dueño | Pendiente |
| C2 · `guard.mjs:447` y `guard.mjs:457` La lista de variables que el shell cambia solo está incompleta: faltan `MAPFILE`, que es el `REPLY` de `mapfile`, y `BASH_REMATCH`. Escenario (bash): `MAPFILE=/bin/ls; mapfile <<<git; $MAPFILE push` -> `none`. `BASH_REMATCH=/bin/ls; [[ git =~ git ]]; $BASH_REMATCH push` -> `none`. En ambos casos el hook lo confirma; el efecto en bash no lo ejecuté. | Baja | delegable | Pendiente |
| C3 · `guard.mjs:446` `LITERAL_PROGRAM` usa `\s`, que en JS incluye U+00A0, `\r`, `\v` y `\f`; el shell no los trata como espacio en blanco. Escenario: `<U+00A0>U=/tmp/ui; $U git push` -> el hook da `none`. Para el shell, la primera palabra no es una asignación: falla, `U` queda sin valor y `$U git push` corre `git push`. Lo mismo con `cd x;<U+00A0>U=…`. Corrección acotada: `[ \t\n]`. | Baja | delegable | Pendiente |
| C4 · `openspec/changes/rq-062-hook-variables-literales/specs/agent-permissions/spec.md:1` El delta solo agrega un requisito y no modifica el vigente (`openspec/specs/agent-permissions/spec.md:157`), que sigue diciendo que un programa cuyo nombre sale de una expansión DEBE preguntar. Escenario: al archivar, la spec viva exige preguntar y no preguntar ante `U=/tmp/ui; $U a`. | Info | delegable | Pendiente |
| C5 · `src/claude-permissions.test.ts:450` El delta nombra los envoltorios `env`, `sudo` y `xargs`, pero solo `env` tiene test. La evidencia de 3.1 en `tasks.md` dice que cada escenario tiene su caso. `sudo` y `xargs` hoy responden `ask`, así que es solo falta de cobertura. | Info | delegable | Pendiente |
| C6 · `guard.mjs:1-4` y `docs/REQUIREMENTS.md:68` La tarea 1.2 está marcada con «la cabecera del archivo al día», pero el diff no toca la cabecera; el comentario nuevo está junto a la función. Además, RQ-062 sigue en 📋 con la rama abierta y el código hecho (la leyenda pide 🔨). | Info | delegable | Pendiente |

**Descartados:**
- **Reemplazo de `$U` también en argumentos:** el valor es el mismo que expandiría el shell y empieza con `/`, así que no activa `+ref` ni opciones.
- **Envoltorio escrito como ruta (`env`, `sudo`, `xargs`):** `resolveLiteral` no lo resuelve y el hook pregunta.
- **`U=/tmp/ui; xargs $U`:** pasa de `ask` a `none`, igual que con la ruta escrita, que es lo pedido.
- **`&&`, `||`, `if`, tubería y prefijo de asignación:** la forma inicial no calza y sigue preguntando.
- **`WORK_PUSH`:** no cambió.
- **Expresión regular dinámica:** el nombre es solo `\w`, sin riesgo de inyección en la expresión.
- **Nombre partido por continuación de línea o por comillas (`unset U\<salto>I`):** da `none`, pero cae en el límite declarado de «un nombre armado al correr» y requiere ofuscar a propósito.
- **`/usr/bin/env git push` sin desenvolver:** es anterior a este cambio (ya lo anota `design.md`) y queda para la lente de seguridad.

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-codigo.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`.

**Aviso:** el control de seguridad de Claude Code rechazó una de mis órdenes, que incluía scripts `bash -c` y `zsh -c` de prueba, al tomarlos por un posible borrado. La orden no corrió, no contenía ningún borrado y no reintenté esos scripts. Por eso el comportamiento de bash en C1 y C2 no está ejecutado.

No edité ni creé archivos del repositorio. Nada en el diff ni en los archivos leídos pedía algo ajeno a la revisión.
