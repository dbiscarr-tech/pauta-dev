Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..c97dc5341609893f6616119a55f97b1f916311f5

## Revisión de seguridad

- **Quién:** agente Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los dos commits del rango.
- **Modo sin pausas:** no activo. No hay aprobaciones anotadas en el change, así que no corrí `verificar-aprobacion.mjs`.
- **Alcance:** `agentes/claude-code/permisos/hooks/guard.mjs` (entero), sus tests, `standards/security.md` y los artefactos del change. Dos preguntas:
  - ¿Relaja algo respecto de `main`?
  - ¿Qué formas de heredoc siguen sin opinión mientras el shell ejecuta lo que viene después?
- **Método:** unas 60 líneas pasadas por el hook de `main`, el nuevo, bash 3.2.57 y zsh 5.9. En el shell se usó `echo MARK`; al hook se le dio la misma línea con `git push --force`, que debería negar. No hay bash 5 en este equipo, así que no se probó.
- **Resultado:** 7 hallazgos (0 altos, 6 medios, 1 bajo).
  - **Relajación:** ninguna. 400 000 líneas aleatorias comparadas con `main`: 0 menos estrictas y 0 errores. También se ve por construcción: `scan()` solo suma la marca y `decide()` la agrega al final.
  - **Huecos:** en S1 a S6 el hook no opina (`none`) y al menos un shell ejecuta la orden. Ya existían en `main`, no son regresiones. Pero incumplen el MUST del delta («pedir confirmación cuando no puede saber con certeza dónde empieza o termina un heredoc»).
  - **Severidad:** les puse Media y no Alta porque el hook es un control parcial declarado, el modo de permisos sigue detrás y las formas son poco habituales.

En los escenarios, `⏎` es un salto de línea.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `agentes/claude-code/permisos/hooks/guard.mjs:135` Dentro de comillas invertidas, el shell busca primero la comilla de cierre; el hook lee el cuerpo más allá de ella hasta el delimitador. Escenario: ``x=`cat <<'E'⏎a`⏎echo MARK⏎E`` → hook `none`; bash y zsh ejecutan. Igual con `<<\E` y dentro de comillas dobles. Corrección: con ``closer === "`"``, dudar si el cuerpo contiene una comilla invertida, o ante todo heredoc ahí dentro. | Media | espera al dueño | Pendiente |
| S2 · `agentes/claude-code/permisos/hooks/guard.mjs:148` Dentro de `$( )`, `E)` se da por cierre seguro, pero zsh no cierra ahí y sigue hasta la línea exacta. Escenario: `x=$(cat <<'E'⏎E)⏎'⏎E⏎)⏎echo MARK⏎# '` → hook `none`; zsh ejecuta, bash 3.2 no. Igual con `E)x`. El delta y el test de formas corrientes (`x=$(cat <<EOF⏎y⏎EOF)`) dan esta forma por cierta. Corrección: dudar si tras cerrar con `E)` queda más adelante una línea que sea el delimitador; así la forma corriente sigue sin pregunta. | Media | espera al dueño | Pendiente |
| S3 · `agentes/claude-code/permisos/hooks/guard.mjs:96` Las comillas dentro de `"${…}"` cierran la cadena para el hook, y la llave abierta entre comillas no se cuenta en `braces`. Un `<<` de texto pasa por heredoc. Escenario: `: "${u:-" <<E "}"⏎echo MARK⏎E` → hook `none`; bash y zsh ejecutan. Es el caso «`<<` dentro de `${…}`» del delta. Corrección: contar también las `${` sin cerrar dentro de comillas dobles. | Media | espera al dueño | Pendiente |
| S4 · `agentes/claude-code/permisos/hooks/guard.mjs:133` Un salto de línea dentro de `${…}` después de `<<` mueve el inicio del cuerpo. La comprobación solo ve saltos anteriores al primero que lee `scan()`, y ese ya es el de la expansión. Escenario: `cat <<'E' ${u:-⏎E⏎}⏎'⏎E⏎echo MARK⏎# '` → hook `none`; bash y zsh ejecutan. Corrección: dudar si al llegar a la línea 126 hay heredocs pendientes y `braces > 0` o `brackets > 0`. | Media | espera al dueño | Pendiente |
| S5 · `agentes/claude-code/permisos/hooks/guard.mjs:113` El hook toma como comentario un `#` que para el shell no lo es, y no ve el heredoc que sigue en la línea. Escenarios: `cat ${u:- #} <<'E'⏎'⏎E⏎echo MARK⏎# '` y `cat <(true)# <<'E'⏎'⏎E⏎echo MARK⏎# '` → hook `none`; bash y zsh ejecutan. `a=(x)# <<'E'…` igual, solo en bash. Corrección: dudar si el texto saltado como comentario contiene `<<` y hay una llave o corchete abierto, o el `#` va pegado a `)`. | Media | espera al dueño | Pendiente |
| S6 · `agentes/claude-code/permisos/hooks/guard.mjs:167` Un operador `<<` partido por una continuación de línea se lee como dos `<`, y el heredoc no se detecta. Escenario: `cat <\⏎<'E'⏎'⏎E⏎echo MARK⏎# '` → hook `none`; bash ejecuta, zsh no. Corrección: dudar si tras `<` vienen una o más continuaciones `\⏎` y otro `<`. | Media | espera al dueño | Pendiente |
| S7 · `standards/security.md:49` La viñeta nueva y `openspec/changes/rq-063-hook-heredoc/design.md` presentan la regla como «forma admitida, no lista de trampas», pero esa garantía solo vale cuando el hook reconoce el `<<` y su contexto. S1 a S6 no figuran como límite, y «Controles de seguridad parciales» pide enumerar lo no cubierto. Escenario: quien lee la viñeta cree que pregunta ante todo heredoc que no sea corriente. Corrección: anotar como límite las formas que no se cierren y agregar un test por cada una que sí. | Baja | espera al dueño | Pendiente |

**Sugerencia para S1 a S6:** corregirlas solo sumando `doubt()`, sin cambiar la lectura, para conservar la garantía de no relajar. Después, repetir la medición de la tarea 1.3, porque S2 y S5 rozan formas más comunes.

## Fuera de alcance (no dependen del heredoc; iguales en `main`)

En todas el hook da `none`:
- **Subshells anidados:** `((echo a); (echo MARK))` se toma como aritmética. Ejecutan bash y zsh.
- **Comillas invertidas anidadas:** ``echo `echo \`echo MARK\`` ``. Ejecutan bash y zsh.
- **`case` dentro de `$( )`:** `echo "$(case x in x) echo MARK;; esac)"`. Ejecuta zsh; bash 3.2 no.
- **Paréntesis dentro de `${…}` en una sustitución:** `echo "$(true ${u#)}; echo MARK)"`. Ejecuta zsh; bash 3.2 no.

Las tres últimas también funcionan dentro del cuerpo de un heredoc sin comillas, pero la causa es el lector de sustituciones. Convendría un requerimiento aparte.

## Descartados

- **`WORK_PUSH` sale antes de mirar la duda:** su expresión no admite saltos de línea ni `<<`; igual que en `main`.
- **Que la pregunta nueva tape una negación:** `strictest()` prioriza `deny`; hay test y pasa.
- **Formas que ya preguntan o niegan bien:** cierre con `\r`, `$[1 <<E ]`, `$\⏎{u:- <<E }`, `$\⏎(…)` en el cuerpo, un `$(` del cuerpo cuyo comentario se come el cierre, `` ` `` multilínea tras `<<`, y `]` dentro de `${…}` en un subíndice.
- **`a=(⏎E⏎)` y `a[⏎E⏎]` tras un heredoc:** el hook no opina, pero ningún shell ejecutó la orden.
- **`shopt -s extglob; echo @(a)# <<'E'`:** no se ejecutó en ninguno de los dos.
- **Pregunta nueva por `$((1<<2))` en un cuerpo sin comillas:** es más estricta, no un problema de seguridad. Contradice en parte «los heredoc corrientes siguen sin pregunta»; queda para la lente de código.
- **Resto de criterios:** sin dependencias nuevas, credenciales, push a `main`, merge delegado ni excepciones a un control.

**Comprobaciones:** `node --test src/claude-permissions.test.ts`: 8 de 8 pasan. No corrí `npm run check` completo. No edité nada del repositorio; `openspec/changes/rq-063-hook-heredoc/review-raw/` aparece sin rastrear y no lo creé yo.

**Reproducir:** `node /private/tmp/claude-502/s/338340346858/scratchpad/sec063/t2.mjs` (casos) y `node /private/tmp/claude-502/s/338340346858/scratchpad/sec063/fuzz.mjs` (comparación con `main`).

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`. También «Agentes de código» y «Controles de seguridad parciales» de `/Users/DiegoBiscar/Proyectos/pauta-dev/standards/security.md`.
