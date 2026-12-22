# Revisiones de RQ-052

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** subagente `pauta-revisor` (modelo que respondió: `claude-sonnet-5-5`), 2026-12-21, sobre `main...6ed605f`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), según los `Co-Authored-By` de los commits.
- **Alcance:** `guard.mjs` (`WORK_PUSH`), `global/METODO.md`, `standards/security.md`, `src/claude-permissions.test.ts`, proposal, design, delta de spec y tasks. Corrió los tests del hook y unas 35 líneas directas contra él.
- **Resultado:** 3 hallazgos Info delegables; no hay errores de código frente al delta de spec. Los dos hallazgos que el revisor marcó de seguridad (git add -A y cd a una ruta arbitraria) son los mismos que S1 y S2, que se conservan en la revisión de seguridad.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `guard.mjs` `WORK_PUSH`: la regex acepta hasta tres pasos en cualquier orden y repetidos, y el spec no lo dice. Escenario: `cd a && cd b && cd c && git push origin feat/x` pasa sin preguntar, aunque la propuesta habla de «cd, add, commit». | Info | delegable | Corregido (delegado): la decisión 3 del `design.md` dice que el orden y la repetición son libres y por qué; dos tests nuevos (`cd` repetido y `commit` antes de `cd`). |
| C2 · `guard.mjs`, rama del commit: `-m ""` pasa la regex. Escenario: `git add -A && git commit -m "" && git push origin feat/x` no pregunta; git aborta el commit y el `&&` corta el push. | Info | delegable | Se deja como está: sin efecto, git rechaza el mensaje vacío y el `&&` corta el push; anotado en la decisión 3 del `design.md`. |
| C3 · `src/claude-permissions.test.ts`: sin casos para comillas simples con `$` o comilla invertida dentro, para tabulador entre pasos ni para `\r` final. | Info | delegable | Corregido (delegado): dos casos nuevos en «none». |

- **Descartados:** comillas dobles sin cerrar y `!!` (sin expansión de historial en un shell no interactivo, igual que antes); `git add ~/.ssh` (git rechaza rutas fuera del repositorio); `cd ~root` (solo cambia de carpeta); incoherencias entre `METODO.md`, `security.md` y el spec (no hay).
- **Verificación de las correcciones:** `npm run check` en verde (286 de 286 tests, build).

## 2. Revisión de seguridad

- **Quién:** subagente `pauta-revisor` (modelo que respondió: `claude-opus-5-5`), 2026-12-21, sobre `main...6ed605f`.
- **Independiente:** sí (contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), según los `Co-Authored-By` de los commits.
- **Alcance:** `guard.mjs` completo y el diff, la spec viva y el delta, `standards/security.md`, el design y el proposal. Probó 30 líneas candidatas contra el hook, sin ejecutar comandos reales.
- **Resultado:** ninguna línea que evite una confirmación o un rechazo; 4 hallazgos Info, todos esperan al dueño. La `WORK_BRANCH_PUSH` es idéntica a la `WORK_PUSH` anterior y ningún rechazo (`--force`, `+refspec`, `main`, otro remoto) se debilita.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `guard.mjs:280` y design, decisión 4 (`cd`). El control parcial no enumera que `cd` (igual que el `-C` de antes) apunta a cualquier repositorio, cuya configuración puede cambiar el destino del push o ejecutar código (`remote.origin.pushurl`, `url.<x>.insteadOf`, `core.sshCommand`, `core.hooksPath`, `pre-commit`, `pre-push`). Escenario: `cd /tmp/clon-ajeno && git commit -m "x" && git push origin feat/x` pasa y se ejecutan los hooks de ese clon. No es nuevo (`git -C` ya pasaba y `git commit` solo no preguntaba). El revisor de código lo clasificó Media; se conserva la fila de seguridad con la severidad más alta de las dos. Propuesta: nombrar el límite en la cabecera del hook y en `standards/security.md`, o limitar la ruta de `cd` a relativa o a `~/Proyectos/…`. | Media | espera al dueño | Decisión de Diego (2026-12-21): opción A. Corregido: el límite está nombrado en la cabecera de `guard.mjs`, en `standards/security.md` y en el `design.md`; la ruta de `cd` no se limita. |
| S2 · design, «Risks / Trade-offs», primer punto (`git add -A`). La mitigación declarada, el escaneo de secretos del CI (RQ-043), actúa después de publicar. Escenario: `git add -A && git commit -m "x" && git push origin feat/x` con un `.env` sin ignorar lleva el secreto al remoto sin confirmación. Equivale a lo que ya pasaba con los tres comandos por separado; la frase solo sobreestima la cobertura. Propuesta: corregir la frase, o quitar `-A`, `-u` y `--all` de la lista y exigir rutas explícitas. El revisor de código lo clasificó Media. | Media | espera al dueño | Decisión de Diego (2026-12-21): opción A. Corregido: la frase del `design.md` ya no atribuye cobertura al escaneo del CI y declara el límite; también en la cabecera del hook y en `standards/security.md`. |
| S3 · `src/claude-permissions.test.ts`: ninguna forma aceptada con `git add --all` ni con `-u` delante del push; el único `--all` del archivo es `git push --all origin`, y `git add -u && git commit -m x` pasa por no haber push, no por `WORK_PUSH`. Escenario: un cambio en la regex que rompa `--all` o `-u` no lo detecta ningún test. | Info | espera al dueño | Aprobado por Diego (2026-12-21). Corregido: dos casos nuevos en «none» (`git add --all && git commit … && git push …` y `git add -u && git push …`). |
| S4 · registro de la aprobación. La decisión de Diego del 2026-12-21 («no esperar otro día de medición y ampliar el hook») está en la rama de RQ-047 (PR #82, sin fusionar), no en esta. En esta rama, `docs/evaluacion-comportamiento.md` no tiene la medición ni la decisión y `docs/REQUIREMENTS.md` no tiene la fila RQ-052. Propuesta: fusionar #82 antes de este PR, o anotar la decisión con su cita en el `design.md`. | Info | espera al dueño | Aprobado por Diego (2026-12-21): fusionar #82 antes. Corregido: #82 está fusionado y `main` se trajo a esta rama; la medición, la decisión y la fila RQ-052 están en `docs/`. |

- **Descartados:** cerrar la comilla con `\` o con comillas mezcladas (pasa, pero para Bash todo queda dentro del mensaje y no se ejecuta nada); `!` en el mensaje; `$(id)`, comilla invertida y `$HOME` entre comillas dobles (preguntan); `\r` y `\n` dentro del mensaje (preguntan); `\u2028` (literal para Bash); byte nulo (se niega); NBSP inicial (Bash no encuentra el comando y el `&&` corta); `git add --pathspec-from-file` y `--chmod` (preguntan); globs, llaves y `:(magic)` (excluidos por la clase de caracteres); `git add ../../etc/passwd` (git lo rechaza); `git commit -m "--amend"` (git toma el valor como mensaje); alias de shell o de git (no aplican); que el hook no decida no aprueba por sí solo (Claude Code sigue su flujo normal de permisos).

- **Verificación de las correcciones de seguridad:** `npm run check` en verde tras S1 a S4.
