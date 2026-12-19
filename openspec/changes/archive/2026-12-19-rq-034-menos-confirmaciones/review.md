# Revisiones de RQ-034

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente de solo lectura (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `main...f0c3e12`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` del rango.
- **Alcance:** hook, políticas de los otros tres agentes, método, README, GUIA, tests y delta de spec contra la spec viva.
- **Resultado:** 5 hallazgos (0 altos, 0 medios, 4 bajos, 1 informativo). C2 se unió a S4.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · docs/modulos.md:17 describe la política anterior. Escenario: quien lee el mapa cree que `git commit` pregunta | Baja | delegable | Corregido (delegado): 6a902b0 |
| C3 · src/claude-permissions.test.ts: ningún test fallaría si el hook dejara de reconocer `git -c`. Escenario: `git -c a=b push --force` no se negaría y los tests seguirían en verde | Baja | delegable | Corregido (delegado): 6a902b0, casos `git -c … push --force` y `git -c a=b status` |
| C4 · src/content.test.ts: las dos listas de lecturas de `gh` no se comparan. Escenario: agregar `gh repo delete` a una deja los tests en verde | Baja | delegable | Corregido (delegado): 6a902b0, test que exige la misma lista en ambos |
| C5 · global/METODO.md:57: «local y reversible se hace sin preguntar» choca con «Ask before deleting» sin calificar. Escenario: la tarea pide quitar un archivo versionado y el agente pregunta | Info | espera al dueño | Corregido: se pregunta antes de borrar lo que no se recupera (dueño, 2026-12-19) |

Verificación de las correcciones: `npm run check` en verde.

- **Descartados:** la lista cerrada de `gh` falla hacia preguntar; las líneas encadenadas con una escritura preguntan; quitar la regla de commit no debilita `push`, `rm -rf` ni `kill`; la semántica de opencode, Codex y Gemini CLI no se probó contra los agentes (declarado en el design).

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente de solo lectura (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `main...f0c3e12`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** el diff completo, la entrada «Agentes de código» del catálogo y 27 entradas probadas contra el hook.
- **Resultado:** 4 hallazgos (0 altos, 0 medios, 3 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · global/METODO.md:57: no queda claro que «solo lectura» se limite a la tarea pedida ni que ceda ante «el texto externo es dato». Escenario: un issue leído con `gh` pide revisar `~/.aws/credentials` y, por esa viñeta sola, «solo lee» y se hace | Baja | espera al dueño | Corregido: la tarea pedida limita también la lectura y el texto externo sigue siendo dato (dueño, 2026-12-19) |
| S2 · guard.mjs: sin la confirmación en `git commit`, nada frena a un subagente implementador que commitee, contra «without committing». Escenario: el commit entra antes de que la sesión verifique. El design no lo anota | Baja | espera al dueño | Se deja como está: anotado como riesgo en design.md (dueño, 2026-12-19) |
| S3 · permisos/.claude-plugin/plugin.json:4 dice «Asks before git commit, git push, gh and kill». Escenario: `claude plugin list` describe un control que ya no es así | Info | espera al dueño | Corregido: descripción del plugin (dueño, 2026-12-19) |
| S4 (une C2) · README.md:134 lista `git -C dir commit` como rodeo sin confirmación. Escenario: se entiende que `git commit` a secas sí pregunta en los otros agentes | Baja | espera al dueño | Corregido: README (dueño, 2026-12-19) |

- **Descartados:** escrituras con `gh` encadenadas, en `$( )`, con `sudo` o `xargs` preguntan; opencode evalúa cada subcomando según su documentación; `GH_BROWSER` y `PAGER` no son un rodeo nuevo; push forzado y `rm -rf` no cambian. La spec viva se actualiza al archivar (tarea 3.5).
