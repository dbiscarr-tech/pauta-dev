Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..a6905f89afe813509df2561b84f83644a6303684

**Modelo que responde:** `claude-sonnet-5-6`. Lente de código, segunda ronda, solo lectura.

**Alcance:** `agentes/claude-code/permisos/hooks/guard.mjs`, `src/claude-permissions.test.ts`, `src/content.test.ts`, el diff de `standards/security.md`, y proposal, design, spec, tasks y review.md del change, más la fila RQ-062. No abrí `review-raw/`; usé los hallazgos como están en `review.md`.

**Resultado:** 3 hallazgos (1 alto, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C7 · `agentes/claude-code/permisos/hooks/guard.mjs:450` `resolveLiteral` quita toda `\`+salto de línea antes de buscar otra mención del nombre, pero el shell no continúa una línea dentro de un comentario. Un comentario terminado en `\` pega su última letra a la línea siguiente y oculta `U=…` o `IFS=…` al límite de palabra (líneas 460 y 462). Escenario: `U=/tmp/ui; echo a # c\`, salto de línea, `U=git; $U push --force` → el hook da `none`, y bash y zsh ejecutan `git push --force` (comprobado el hook, y el shell con `echo` en lugar del push). Lo mismo con `true # x\` seguido de `IFS=/; $U a`. Con la ruta antes del cambio preguntaba. Ningún test lo cubre. | Alta | espera al dueño | Pendiente |
| C8 · `openspec/changes/rq-062-hook-variables-literales/specs/agent-permissions/spec.md:4` El requisito dice «solo si la línea empieza asignando», pero el código (`guard.mjs:436`), `design.md` y `standards/security.md` admiten un `cd <ruta>` antes, y el test lo exige. Escenario: `cd /tmp; U=/tmp/ui; $U a` → `none`, cuando la spec viva diría que debe preguntar. | Info | delegable | Pendiente |
| C9 · `openspec/changes/rq-062-hook-variables-literales/tasks.md:9` La evidencia de 1.2 («667 comandos de glpi queda 1 pregunta por expansión») es de la primera versión y no se actualizó con la forma cerrada de 31c6cfc. `design.md` (Risks) dice «quedan 2 de 678». Escenario: quien retome o revise el change lee dos mediciones distintas como evidencia del código actual. No repetí la medición. | Info | delegable | Pendiente |

**Sobre C7:** tiene la misma clase y severidad que S1 (se pierde una pregunta, también ante un force push), aunque exige escribir la línea de forma poco habitual. Propuesta sin aplicar: no resolver si la línea original contiene `\`+salto de línea, o que las continuaciones las una el lector que ya distingue los comentarios. Conviene que la lente de seguridad lo vea.

**Correcciones de la primera ronda**
- **C1 a C3 y S1 a S4:** los casos descritos quedan cerrados. Están en `REVIEW_CASES` o en `VARIABLE_CASES` y los tests pasan. C7 es una vía nueva por la unión de líneas, no uno de esos casos.
- **C4:** cerrado. El delta modifica el requisito vigente, conserva sus cuatro escenarios y `openspec validate --strict` es válido.
- **C5:** cerrado, con tests de `sudo` y `xargs`.
- **C6:** cerrado. La cabecera de `guard.mjs` está al día y RQ-062 figura en 🔨 (la celda se confirma en el `grep` de la fila).

**Verificación:** `node --test src/claude-permissions.test.ts src/content.test.ts` dio 76 de 76. No ejecuté `npm run check` completo.

**Descartados**
- Indirección `${!V:=git}` y `${(P)V::=git}`: la primera no reasigna una variable ya puesta, y en la segunda los paréntesis hacen que no se resuelva.
- Asignación dentro de aritmética: nombra la variable, o solo puede darle un número.
- `$$U`, `\$U` y `'$U'`: no permiten reasignar con los programas de la lista.
- `if`, `for` y `while` con `$U` siguen preguntando (`fi`, `for` y `done` no están en la lista). Es conservador y coincide con `design.md`.
- `U=/usr/bin/GIT` da `none`, igual que la ruta escrita directamente. No pierde ninguna pregunta frente a esa forma, que es el objetivo del diseño.
- `env -S "git push"` no pregunta. Es anterior al cambio y no depende de la variable.

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-codigo.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`.

Sin pantallas ni dependencias en el diff. No encontré en los archivos leídos instrucciones ajenas a la revisión.
