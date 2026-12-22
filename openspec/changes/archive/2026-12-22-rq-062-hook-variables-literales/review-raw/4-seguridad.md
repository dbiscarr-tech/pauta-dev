Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..a6905f89afe813509df2561b84f83644a6303684

## Revisión de seguridad, segunda ronda (RQ-062)

- **Quién:** Claude Code, lente de seguridad (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22.
- **Independiente:** sí (contexto limpio y otro modelo que el implementador).
- **Modo sin pausas:** inactivo.
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los 5 commits del rango.
- **Alcance:** `guard.mjs` completo (foco en `resolveLiteral`, líneas 443-474), sus tests, `standards/security.md:47`, la fila RQ-062 y el change.
  - **Pregunta:** qué líneas preguntaban en 99dc48c y ahora no, mientras el shell ejecuta otra cosa que la ruta asignada.
  - **Método:** pasé unas 40 líneas por el hook de 99dc48c y por el de la cabeza. Comprobé el efecto en bash 3.2.57 y zsh 5.9 (`-f`), con `echo` o `pwd` en lugar de `git`. No ejecuté ningún push.
  - **Tests:** `src/claude-permissions.test.ts` pasa 11 de 11, así que ninguno cubre lo que sigue. No corrí `npm run check` completo.
- **Resultado:** 7 hallazgos (2 altos, 3 medios, 2 bajos). Las variantes escritas en S1 a S4 quedaron cerradas, pero la forma cerrada todavía se salta por otras vías. S5 a S8 contradicen la spec («Algo que puede cambiar la variable… pide confirmación»).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S5 · `agentes/claude-code/permisos/hooks/guard.mjs:459` El hook une `\` + salto de línea en todo el texto, pero dentro de un comentario el shell no lo une. La reasignación queda pegada al comentario y la búsqueda de menciones no la ve. Escenario: `U=/tmp/ui; # a\⏎U=git; $U push --force` (⏎ = salto de línea) pasa de `ask` a sin opinión, y bash y zsh ejecutan `git push --force`. Verificado. | Alta | espera al dueño | Pendiente |
| S6 · `agentes/claude-code/permisos/hooks/guard.mjs:470` `running === ""` se acepta como inocuo, y así se lee un comando que es solo una sustitución. Escenario: `U=/tmp/ui; $(echo printf -vU git); $U push --force` pasa de `ask` a sin opinión, y bash ejecuta `git push --force`. En zsh pasa lo mismo con `$(echo print -vU git)`, y en bash también con comillas invertidas. Verificado. | Alta | espera al dueño | Pendiente |
| S7 · `agentes/claude-code/permisos/hooks/guard.mjs:472` La lista cerrada confía en que `commandsOf` ve todos los comandos, y un heredoc con delimitador partido (`E"F"`) los esconde. Escenario: `U=/tmp/ui; cat <<E"F"⏎x⏎EF⏎printf -vU git⏎E⏎$U push --force` pasa de `ask` a sin opinión, y bash ejecuta `git push --force`. Verificado. | Media | espera al dueño | Pendiente |
| S8 · `agentes/claude-code/permisos/hooks/guard.mjs:453` En zsh, los programas «inocuos» sí permiten cambiar la variable, por una expansión de su argumento o redefiniéndolos. Escenario: `UI=/tmp/ui; X=U"I"; echo "${(P)X::=git}"; $UI push --force` pasa de `ask` a sin opinión, y zsh ejecuta `git push --force`. También con `functions=(echo 'print -vU git'); echo; $U push`. Verificado. | Media | espera al dueño | Pendiente |
| S9 · `agentes/claude-code/permisos/hooks/guard.mjs:473` El analizador borra las sustituciones, así que `$U$(…)` se lee como `$U` exacto y se juzga una ruta incompleta. Escenario: `U=/usr/bin/g; $U$(echo it) push --force` pasa de `ask` a sin opinión, y el shell ejecuta `/usr/bin/git push --force`. Verificado con `/bin/ec` + `ho` en bash y zsh. | Media | espera al dueño | Pendiente |
| S10 · `agentes/claude-code/permisos/hooks/guard.mjs:465` S4 pasó a minúsculas solo la comparación con `RUNNERS`; el programa resuelto se juzga con sus mayúsculas, que macOS no distingue. Escenario: `U=/bin/RM; $U -rf x`, `U=/bin/SH; $U -c 'git push'` y `U=/usr/bin/GIT; $U push --force` pasan de `ask` a sin opinión. Hook verificado; `/bin/SH`, `/bin/RM` y `/usr/bin/GIT` existen en este equipo. | Baja | espera al dueño | Pendiente |
| S11 · `openspec/changes/rq-062-hook-variables-literales/design.md:33` El commit 31c6cfc borró la sección «Aprobación» con el «si» a la propuesta (uuid `a4d181cd…`) y dejó solo «aplica a». Escenario: al archivar, el change no dice quién aprobó relajar el control, y una revisión posterior no tiene qué verificar. `proposal.md:15` todavía dice que el alcance «espera su aprobación». | Baja | espera al dueño | Pendiente |

### Corrección propuesta

**S5 a S9, una sola regla.** La causa común es que la lista cerrada se apoya en un analizador que no lee igual que el shell. Propongo no resolver (seguir preguntando) si el texto posterior a la asignación contiene algo de esto:
- `\` + salto de línea;
- `$(` o comillas invertidas;
- `<<` (heredoc);
- `$'`;
- `${` que no sea exactamente `${NOMBRE}`;
- otra asignación, incluida `nombre=(…)`.

Además, `running === ""` solo debería valer para el `U=…` inicial. Con esto sobra unir las líneas continuadas. Hace falta un test por cada escenario de la tabla.

No probé esta corrección. Es más estricta, así que conviene repetir la medición con los comandos de glpi: los que usen `$(…)` o heredocs junto a `$U` volverían a preguntar.

**S10.** Al resolver, juzgar el nombre base en minúsculas, o no resolver si trae mayúsculas. La ruta escrita (`/bin/RM -rf x`) ya callaba antes del diff; aquí se pierde solo la pregunta que daba la variable.

**S11.** Restaurar la nota del «si» junto a la de «aplica a» y poner al día la frase de `proposal.md`.

**Sobre la severidad:** el hook no es una frontera de seguridad (RQ-054) y detrás queda el modo de permisos. S5 y S6 son Altas porque saltan una negación o una pregunta en los dos shells con sintaxis corriente. Casi todos exigen escribir la línea a propósito, y el dueño puede bajarlos por eso.

### Comprobación de S1 a S4

Todas las variantes repetidas dan `ask`:

- **S1** (`printf -vU`, `export U"I"=`, `read U\I`, `unset -m`): variantes cerradas; el mismo efecto vuelve por S5 a S8.
- **S2** (U+00A0 al inicio y tras `cd`, `\r`, `\f`): cerrado.
- **S3** (`argv`, `BASH_REMATCH`): cerrado.
- **S4** (`caffeinate`, `arch`, `ENV`): cerrado para los de la lista; ver S10.

`review.md` los da por «Corregido: 31c6cfc». Para S1 convendría enlazar S5 a S8.

### Descartados

- **`U=/tmp/ui && true & …`, `U[0]=git`, `${U::=git}`, `exec {UI}>…`, `for U in …`, y una función con otro nombre:** siguen en `ask`.
- **`PATH=/tmp; $U push`:** el hook calla, pero el shell ejecuta la ruta absoluta asignada.
- **`echo 'a\⏎'; $U push`:** el hook une dentro de comillas simples y el shell no, pero se ejecuta la ruta asignada.
- **`$(echo git push)` y `/usr/bin/g$(echo it) push`, sin variable:** ya callaban en 99dc48c. Son límites anteriores al diff; S6 y S9 son lo que la regla nueva pierde a partir de ellos.
- **Alias o función del perfil, envoltorio fuera de la lista, `python3 -c` y lo que haga el programa por dentro:** límites declarados en `security.md:47`.
- **Otros criterios del anexo:** el diff no agrega dependencias, credenciales, push a `main`, merge delegado ni excepciones del escáner de secretos.

### Verificación de las aprobaciones

El encargo dice que `design.md` tiene dos aprobaciones anotadas. En la cabeza del rango hay una; la otra la recuperé del historial (agregada en f4e9b95, borrada en 31c6cfc; ver S11). Verifiqué ambas con `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/verificar-aprobacion.mjs`.

1. **Propuesta (borrada de `design.md`).** `verificar "si" --sesion be4162dd-9f7f-4a8e-b70d-7db47b20edde --uuid a4d181cd-9428-40c9-8ab8-c99cbf2c6a6a`, código 0:
```
verificado (2026-12-22T22:35:49.131Z); lee el mensaje y confirma que aprueba:
«si»
```
2. **Forma cerrada.** `verificar "aplica a" --sesion be4162dd-9f7f-4a8e-b70d-7db47b20edde --uuid 84140bee-e292-4853-862e-198fa12a3d94`, código 0:
```
verificado (2026-12-22T22:44:43.269Z); lee el mensaje y confirma que aprueba:
«aplica a»
```

- **Lectura:** los dos mensajes son afirmativos y no contienen rechazo.
- **Lo que no prueba:** el script no muestra la pregunta a la que responde cada uno; eso lo dice solo `design.md`.
- **Alcance:** aprueban la regla descrita, no los huecos S5 a S9, que la contradicen.

### Anexos leídos

- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md`
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`

De `standards/security.md` leí solo el diff, que incluye el párrafo «Modo de permisos» completo, no toda la sección «Agentes de código». `AGENTS.md` lo tuve en el contexto. También leí `review.md` y `review-raw/2-seguridad.md` de la ronda anterior.

**Otras notas:** no modifiqué nada del repositorio (`git status` limpio). Dejé tres archivos de prueba fuera de él, en `/private/tmp/claude-502/s/406588862959/scratchpad/seg62` (`old.mjs`, `t.mjs` y `t2.mjs`); `node /private/tmp/claude-502/s/406588862959/scratchpad/seg62/t.mjs` repite la mayoría de los casos y `t2.mjs`, los restantes. Ningún archivo leído pedía algo ajeno a la revisión.
