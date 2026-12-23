Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..cc880c0ade3416cd1dd4befa3003c414bf0a65fb

## Revisión de seguridad (segunda ronda)

- **Quién:** agente Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los commits del rango.
- **Modo sin pausas:** no activo. No hay aprobaciones con formato «Aprobación:», así que no corrí `verificar-aprobacion.mjs`.
- **Alcance:** `agentes/claude-code/permisos/hooks/guard.mjs` (entero), sus tests, `standards/security.md` y los artefactos del change. Tres preguntas: si S1 a S6 y C1 a C3 quedaron cerrados, si se relaja algo, y qué heredocs siguen sin pregunta.
- **Método:** al hook se le dio la línea con `rm -rf zz`. Los shells (bash 3.2 y zsh) ejecutaron la misma línea con un `echo` o `printf` inofensivo. bash 5 no está en este equipo y no se probó.

**Resultado:** 3 hallazgos (2 medios, 1 bajo).
- **Cierre de la primera ronda:** los escenarios literales de S1 a S6 y C1 a C3 pasan de `none` en `main` a `ask`. La causa de C3 solo se cerró en parte (ver S9).
- **Relajación:** ninguna. Unas 750 000 líneas aleatorias comparadas con `main`: 0 menos estrictas y 0 errores del hook. También se ve en el código: `scan()` solo suma marcas y `decide()` agrega la pregunta al final.
- **Regresiones:** ninguna. S8 y S9 dan `none` también en `main`. S10 tampoco puede ser regresión, porque el hook nuevo nunca es menos estricto.
- **Lo importante:** S8 y S9 no son formas rebuscadas. Un agente puede escribirlas sin querer, así que no recomiendo dejarlas solo como límite.

En los escenarios, `⏎` es un salto de línea.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S8 · `agentes/claude-code/permisos/hooks/guard.mjs:201-205` (y `:78`) Un heredoc abierto en `<( )` o `>( )` que se cierra en la misma línea no deja duda: el hook toma las líneas siguientes como cuerpo, pero el shell las ejecuta como órdenes. La comprobación de `:78` solo cubre `$( )` y comillas invertidas, porque `<(` se lee como un `(` corriente. Escenario (verificado): `diff <(cat <<'EOF') b⏎rm -rf zz⏎EOF` → hook `none`; bash y zsh ejecutan la línea del medio. Igual con `done < <(cat <<'EOF')`, `tee >(cat <<'EOF')` y `f() { cat <(cat <<E); }`. **Probabilidad de aparecer sin querer: media**; es una forma natural de comparar un texto con un archivo, y se ejecuta el propio texto. Corrección: dudar si al cerrar el `)` de un `<(` o `>(` queda pendiente un heredoc abierto dentro. El subshell `(cat <<'EOF')⏎…` sí se lee bien y no debe preguntar. | Media | espera al dueño | Pendiente |
| S9 · `agentes/claude-code/permisos/hooks/guard.mjs:176-177` C3 se cerró solo para líneas que empiezan por el delimitador. bash 3.2 cierra `$( )` o `<( )` con cualquier `)` sin pareja del cuerpo, también con el delimitador entre comillas, y ejecuta el resto del cuerpo. Escenario (verificado): `MSG=$(cat <<'EOF'⏎1) uno⏎rm -rf zz⏎EOF⏎)` → hook `none`; bash 3.2 ejecuta, zsh no. Igual con `:)`, `a) b` y `cat <(cat <<'E'⏎foo )⏎…`. **Probabilidad de aparecer sin querer: alta donde el shell sea bash 3.2** (el `/bin/bash` de macOS), porque basta una lista numerada; nula en zsh. No ocurre dentro de comillas dobles: `git commit -m "$(cat <<'EOF' …)"` no ejecutó nada. Corrección: dudar si, dentro de `$( )` o `<( )` sin comillas dobles, una línea del cuerpo lleva un `)` sin su `(`. Antes de cerrar, repetir la medición de 1.3, porque la forma es común. | Media | espera al dueño | Pendiente |
| S10 · `agentes/claude-code/permisos/hooks/guard.mjs:137-142` Un `<<` dentro de una lista de bash, `x=( … )`, se lee como heredoc. Para bash es un error de sintaxis, tras el cual sigue con la línea siguiente. Escenario (verificado): `files=(a <<EOF⏎rm -rf zz⏎EOF⏎)` → hook `none`; bash 3.2 ejecuta, zsh no. **Probabilidad: muy baja**; la línea ya es errónea. Se puede declarar como límite, o dudar ante un `<<` tras `=(`. | Baja | espera al dueño | Pendiente |

**Severidad:** puse Media a S8 y S9 porque el hook es un control parcial declarado, el modo de permisos sigue detrás y no son regresiones. El dueño puede subir S8: funciona en los dos shells. Los dos incumplen el MUST del delta («no puede saber con certeza dónde empieza o termina un heredoc»), y S8 también la decisión de `design.md` de dudar ante un heredoc sin cuerpo al cerrar.

**Si alguno se deja como límite:** la viñeta de `standards/security.md:48` solo dice que la lista no es exhaustiva. Habría que nombrar ahí la forma concreta.

## Formas rebuscadas (sin numerar)

La búsqueda aleatoria, ya sin las familias de S8 y S10, dejó 15 fugas en unas 383 000 líneas:
- **Variantes de S8 y S9:** 7 líneas, la mayoría con una continuación `\⏎` en medio.
- **Líneas inválidas o con `((` o `$((` sin cerrar:** 8 líneas, como `<<\E<<<((⏎$(@)⏎E` en zsh o `<${u#E$((<<"E" }⏎@⏎E` en bash. Probabilidad casi nula. Rozan la lectura de `((`, ya conocida y fuera de alcance. Basta con el límite actual.

## Descartados

- **`WORK_PUSH` sale antes de mirar la duda:** su expresión no admite saltos de línea ni `<<`.
- **Que la pregunta tape una negación:** `strictest()` prioriza `deny`, y su test pasa.
- **Formas probadas que ya preguntan o niegan:** cierre con `\r`, `#` pegado a una palabra o a comillas, `$[1<<E]`, `a=([1<<E]=1)`, `${a##* #}`, `x=$(cat <<E)⏎…`, `x=$(cat <(cat <<E))⏎…` y `$( (cat <<'E'⏎E))…`.
- **Formas sin pregunta que ningún shell ejecutó:** paréntesis equilibrados en el cuerpo, `\)`, `# a)`, `case` con `a)` y `esac`, y un apóstrofo suelto antes del `)`.
- **Resto de criterios:** sin dependencias nuevas, credenciales, push a `main`, merge delegado ni excepciones a un control.

## Comprobaciones

- `node --test src/claude-permissions.test.ts src/content.test.ts`: 72 de 72 pasan. No corrí `npm run check` completo ni repetí la medición sobre comandos reales.
- No edité nada del repositorio. Al terminar vi dos cambios sin commitear que no son míos: la fila RQ-064 en `/Users/DiegoBiscar/Proyectos/pauta-dev/docs/REQUIREMENTS.md` y `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-063-hook-heredoc/review-raw/3-codigo.md`, que no leí.
- **Reproducir**, desde `/private/tmp/claude-502/s/338340346858/scratchpad/s2/w`:
  - `node /private/tmp/claude-502/s/338340346858/scratchpad/s2/known.mjs`: S1 a S6, C1 a C3 y otras formas.
  - `node /private/tmp/claude-502/s/338340346858/scratchpad/s2/v.mjs`: S8 y S10.
  - `node /private/tmp/claude-502/s/338340346858/scratchpad/s2/v2.mjs` y `node /private/tmp/claude-502/s/338340346858/scratchpad/s2/v3.mjs`: S9 y variantes de S8; `v3.mjs` compara con `main`.
  - `node /private/tmp/claude-502/s/338340346858/scratchpad/s2/fuzz.mjs 75` y `node /private/tmp/claude-502/s/338340346858/scratchpad/s2/fuzz2.mjs 80`: búsqueda aleatoria.

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`. De `/Users/DiegoBiscar/Proyectos/pauta-dev/standards/security.md` leí solo la parte de «Agentes de código» que aparece en el diff, no la sección entera.
