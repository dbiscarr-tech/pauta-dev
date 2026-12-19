# Revisiones de RQ-029

Registro de las revisiones del change y de la decisión sobre cada hallazgo. Si las dos lentes dieron el mismo defecto, queda en la fila de seguridad.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `main...223ded8`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` del rango.
- **Alcance:** el hook y sus archivos, el adaptador, `desired.ts`, tests, README y el change. Probó el hook con entradas JSON.
- **Resultado:** 5 hallazgos propios (0 altos, 0 medios, 5 bajos); otros tres se juntaron con S3, S5 y S4.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C3 · guard.mjs `program` — `command -v gh` se toma como uso de `gh`. Escenario: `command -v gh && echo ok` → pide confirmación | Baja | delegable | Corregido (delegado): `command -v` no decide; casos en los tests |
| C4 · guard.mjs heredoc — no reconoce `EOF)` como cierre dentro de `$( )`. Escenario: `x=$(cat <<EOF … EOF); git push -f` → sin respuesta | Baja | delegable | Corregido (delegado): reconoce `EOF)` dentro de `$( )`; casos en los tests |
| C5 · guard.mjs redirecciones — el destino queda como palabra. Escenario: `2>/dev/null rm -rf x` → sin respuesta; `git push 2>&1 -f` → pregunta en vez de negar | Baja | delegable | Corregido (delegado): descarta redirecciones con su destino; casos en los tests |
| C6 · guard.mjs — mal leídos `$'…\'…'` y los `$( )` de un heredoc sin comillas. Escenario: `echo $'don\'t'; rm -rf x` → sin respuesta | Baja | delegable | Corregido (delegado): lee `$'…'` y las sustituciones de heredocs sin comillas; casos en los tests |
| C7 · tests — no detectarían un plugin que no carga o no arranca. Escenario: `"command": "nod"` en hooks.json → tests en verde y todo Bash bloqueado | Baja | delegable | Corregido (delegado): comprueba `type`, `command` y el plugin con el paquete real; casos en los tests |

- **Descartados:** el instalador incluye `.claude-plugin/`; el perfil `base` quita los archivos; `doctor` y la CLI no suponen un solo archivo; sin cuelgues con entradas grandes; `sh -c`, scripts y alias son límites declarados.

`npm run check` tras las correcciones: en verde (258 tests).

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `main...223ded8`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** lo que promete la spec y el README, si el plugin debilita permisos, inyección por el texto del comando y límites declarados.
- **Resultado:** 6 hallazgos (0 altos, 3 medios, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · guard.mjs — `<<` dentro de `(( ))` se toma como heredoc y oculta las líneas siguientes. Escenario: `((x=1<<2))` y en la línea siguiente `git push --force` → sin respuesta | Media | espera al dueño | Corregido: `(( ))`, `$(( ))` y `let` no abren heredoc |
| S2 · guard.mjs — el agente puede apagar el plugin sin confirmación. Escenario: `claude plugin disable pauta-dev-permisos@skills-dir` → sin respuesta | Media | espera al dueño | Corregido: pide confirmación; editar los archivos queda declarado |
| S3 (y C1) · guard.mjs — las opciones con valor de un envoltorio ocultan el programa, contra lo que promete el README. Escenario: `sudo -u root rm -rf x`, `xargs -I {} rm -rf {}` → sin respuesta | Media | espera al dueño | Corregido: tabla de opciones con valor por envoltorio |
| S4 (y C8) · guard.mjs y README — `git push origin +main`, `--mirror`, `:main` y las opciones abreviadas (`--force-w`) no se niegan, y el README sugiere que `+main` sí. Escenario: `git push origin +main` → solo pregunta | Baja | espera al dueño | Corregido: se niegan `+refspec`, `--mirror`, `--force-w…` y las abreviadas de `rm`; `:rama` sigue preguntando |
| S5 (y C2) · README — límites sin declarar: `find -exec`, `exec`, `eval`, variables, `$'…'`. Escenario: `find . -exec rm -rf {} +` → sin respuesta | Media | espera al dueño | Corregido: cubre `find -exec` y `exec`; `eval`, variables y `$'…'` declarados |
| S6 · hooks.json — el bloqueo al fallar no existe antes de la 2.1.295 (ya declarado; sin cambio propuesto) | Info | espera al dueño | Se deja como está: ya está declarado |

- **Descartados:** el hook nunca responde `allow`, así que no afloja permisos; que una regla `deny` del usuario siga ganando es plausible pero no se probó; sin inyección (sin shell ni `eval`); escribir en `~/.claude/` ya permitía cambiar ajustes.

`npm run check` tras las correcciones: en verde.
