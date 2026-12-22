# Design

## Context

- `commandsOf` parte la línea en comandos y deja visible lo que `judge` necesita: `$(echo git) push -f` produce un comando con programa vacío (`["", "push", "-f"]`), `$G push -f` uno con programa `$G`, `eval "git push -f"` uno con `eval`, `xargs git push` uno con `xargs` como envoltorio (que `program()` quita, dejando `git` sin sus argumentos), `bash -c "…"` uno con `bash`, y `git -c alias.p=push p --force` conserva `-c alias.p=push` en las opciones de `git`.
- `judgeGit` solo mira `push`; el resto de los subcomandos de `git` pasa sin opinión.
- La auditoría (hallazgo A3) comprobó cada una de esas formas ejecutando el hook; el hook devuelve «sin opinión» y el control real es el modo de permisos de Claude Code (las sesiones recientes corren en `auto`).
- La spec `agent-permissions` exige que `setup` no modifique `settings.json`: se mantiene (decisión de Diego, 2026-12-21).

## Goals / Non-Goals

**Goals:** cerrar las evasiones baratas del hook, hacer preguntar las acciones destructivas o de publicación locales que hoy pasan sin opinión, y decir en las reglas cuál es el control real.

**Non-Goals:** analizar un script o una expansión (el hook sigue sin ser un shell ni una frontera de seguridad), `rm -r`, `curl`, `permissions.deny` y `ask` en `settings.json`, y el token de `gh` de grano fino.

## Decisions

1. **Preguntar, no negar.** Lo escondido no es necesariamente malo (`$(git rev-parse --show-toplevel)` en un argumento es común); lo que se quiere es que el dueño lo vea. Se niega solo lo que ya se negaba (`push --force`, `rm -rf`).
2. **Programa que sale de una expansión:** en `judge`, un programa vacío (la expansión ya se partió en su propio comando) o cuyo **nombre base** (lo que queda tras la última `/`) contiene `$` o comillas invertidas, pregunta. Una expansión como argumento (`echo $HOME`) o dentro de una ruta (`$HOME/bin/foo`) no; un `$X/git push -f` conserva su `deny` porque el nombre base es `git` (decisión de Diego sobre C1, opción A).
3. **`eval`, `sh|bash|zsh|dash -c` y `xargs` seguido de `git|gh|rm|npm|pnpm|yarn|bun|npx`** preguntan. `xargs echo`, `bash script.sh` y `eval` dentro de un `echo` no. Es una lista cerrada de programas.
4. **`git -c`:** pregunta si el valor define o carga un alias (`alias.`, `include.`, `includeIf.`), por `-c`, `--config-env` (también con `=`) o `GIT_CONFIG_*`. Otros `-c` (`-c user.name=x`) siguen pasando. La pregunta no rebaja un `deny`: el resultado es el más estricto de la pregunta y de lo que dice el subcomando (revisión S1).
5. **`git reset --hard`, `git clean` (sin dry-run; el valor de `-e` y `--exclude` no cuenta como `-n`), `git branch -D` y `--delete --force` (también abreviados, desde `--del` y `--forc`):** preguntan. `git reset` sin `--hard`, `git clean -n`, `git branch -d` y `git branch` no. Un shell sin script (que lee de la entrada) también pregunta, salvo `--version` y `--help`.
6. **`npm publish` (y sus abreviaturas `pub`, `publ`, `publi`), `unpublish` y `deprecate` preguntan y no se niegan.** El publish de este repositorio lo hace `release.yml` por tag, pero otros proyectos de Diego pueden publicar a mano. Alternativa: `deny` (el dueño lo corre él mismo con `!`); se descartó para no cerrarle la puerta a una publicación legítima aprobada en la conversación. Si Diego prefiere `deny`, es cambiar una palabra y un test.
7. **El modo de permisos admitido va en `standards/security.md`**, no en `METODO.md`: el margen frente al límite de 32 KiB de Codex es de unos 20 bytes (RQ-058 lo resuelve). La entrada «Agentes de código» dice «default o auto; nunca bypass» y que la seguridad descansa en ese modo y en el clasificador de Claude Code; el hook no los reemplaza. Se corrige la frase de la excepción de push (RQ-052): no la pregunta el hook, la decide el modo de permisos.

## Risks / Trade-offs

- Más forma que contenido: un `bash script.sh`, otro intérprete (`python -c`), un alias de shell o de `~/.gitconfig` y las secuencias `$'\x67it'` siguen sin verse; la cabecera del hook y `standards/security.md` los declaran como límites.
- `xargs` y `bash -c` preguntan por cualquier uso con esos programas; son raros en el camino común (en la medición de RQ-047 no aparecen entre las confirmaciones frecuentes).
- Sin el token de grano fino, un agente engañado por un texto externo conserva el alcance del token de `gh`; se anota como recomendación real y no se implementa aquí.
- **Depende de RQ-053 (#91):** las dos ediciones tocan `judge` y los envoltorios de `guard.mjs`; se aplican después de fusionar #91 para evitar conflictos.

## Arquitectura

No es una app. El cambio vive en `guard.mjs` (funciones puras sobre las palabras de cada comando, como las existentes) y en una entrada del catálogo; `src/architecture.test.ts` no se afecta.

## Estándares

- Agentes de código (`standards/security.md`): se agrega el modo de permisos admitido y el límite del hook; criterio propio de RQ-054 sobre el hallazgo A3. Verificación: los tests del hook y las anclas de `src/content.test.ts`.
- Delegación y permisos: no hay entrada del catálogo para un hook de permisos; criterio propio de este repositorio.
