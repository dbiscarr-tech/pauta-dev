# Design

## Context

Ver proposal.md. El adaptador de cada agente (`agentes/<id>/agente.json`) ya admite `permisos: { origen, destino }` y `src/domain/desired.ts` copia el archivo con plan, respaldo y manifiesto (así se instala `opencode.jsonc`). Codex, Gemini CLI, Cursor, Copilot y Windsurf tienen `permisos: null`. En esta máquina no hay Codex ni Gemini CLI instalados (solo existe `~/.gemini` de otra herramienta), así que la sintaxis no se puede ejecutar contra el agente real.

## Goals / Non-Goals

**Goals:**
- Instalar la misma política que opencode en los agentes que la leen de un archivo propio.
- No tocar la configuración personal del usuario ni agregar lógica al instalador.

**Non-Goals:**
- Fusionar JSON en `cli-config.json` (Cursor) o en los ajustes de Windsurf.
- Cubrir los flags `--deny-tool` de Copilot con un wrapper o un alias.

## Decisions

- **Alcance: Codex y Gemini CLI.** El RQ nombraba cinco agentes; la verificación de la documentación muestra que solo estos dos leen los permisos de un archivo propio. Para los otros tres, instalarlos exigiría un mecanismo nuevo (fusionar JSON con los ajustes del usuario) o no existe (Copilot niega solo por sesión). Alternativa descartada: agregar el mecanismo de fusión ahora, por tres agentes y sin necesidad probada (YAGNI); queda como RQ si se quiere.
- **Un archivo propio por agente.** `{dir}/rules/ia_dev.rules` en Codex y `{dir}/policies/ia_dev.toml` en Gemini CLI: ambos cargan todos los archivos de su carpeta y combinan las reglas, así que la política no pisa nada. Se reutiliza `permisos` del adaptador; el instalador no cambia.
- **Reglas de Codex.** `prefix_rule(pattern=[...], decision="prompt")` para `git commit`, `git push`, `gh` y `kill` (más `pkill` y `killall`, como en opencode) y `decision="forbidden"` para `git push --force`, `git push -f`, `rm -rf` y `rm -fr`. Con varias reglas aplicables gana la más estricta (forbidden, prompt, allow), así que el orden no importa. Los demás comandos siguen la política de aprobación del propio Codex.
- **Reglas de Gemini CLI.** `[[rule]]` con `toolName = "run_shell_command"` y `commandPrefix`, decisión `ask_user` o `deny`; el `deny` con prioridad mayor que el `ask_user`, porque gana la regla de mayor prioridad.
- **Límite conocido.** Ambos agentes comparan por prefijo del comando: `git push origin --force` no coincide con `git push --force`. Codex niega `--force`, `-f`, `-fu`, `-uf` y `--force-with-lease` justo después de `git push`; la regla de Gemini CLI mira el comando completo, anclada al campo `command`, y cubre también los flags cortos con `f` en cualquier posición. El README declara lo que no cubre (incluidos los rodeos comunes que ninguna política cubre) y no promete más. Gemini CLI agrega su propio límite de palabra al prefijo, así que un `commandPrefix` no termina en espacio. En opencode las reglas con comodín sí cubren la posición.
- **Lectura de `~/.claude/`.** opencode necesita permiso para leer fuera del proyecto. Codex y Gemini CLI no tienen una regla equivalente en estos archivos; en la tarea de verificación se comprueba si lo necesitan y, si sí, se documenta cómo en el README.
- **Verificación sin el agente.** Mientras no estén instalados, los tests comprueban que cada archivo contiene las mismas acciones que `opencode.jsonc` y que la sintaxis sigue la documentación oficial citada en `fuentes`; si `codex` está disponible, se usa `codex execpolicy check`. Se dice explícitamente en la evidencia que no se probó contra el agente real.

## Estándares

- **Seguridad:** la política de permisos de los agentes no tiene entrada en `standards/security.md` (la sección cubre verificación de seguridad y dependencias). Es la política que ya aplica opencode, decidida por Diego; no se agrega una entrada nueva. Desviaciones: Cursor, Windsurf y Copilot quedan sin permisos instalables, con la razón declarada.
- **Entrega:** el instalador y su plan, respaldo y manifiesto (spec `agent-setup`) no cambian.

## Risks / Trade-offs

- La sintaxis no se prueba contra el agente real: un error en el archivo podría hacer que el agente lo ignore o falle al cargar. Mitigación: se sigue la documentación oficial citada, se valida con `codex execpolicy check` si está disponible, y se pide a Diego probarlo al instalar Codex o Gemini CLI por primera vez.
- La coincidencia por prefijo no atrapa `--force` en otra posición. Mitigación: variantes comunes y límite declarado.
- El alcance baja de cinco a dos agentes respecto de lo que decía el RQ; se actualiza la fila de `REQUIREMENTS.md` para reflejarlo.

## Orquestador

No aplica el modo orquestador: las tareas son contenido y configuración (archivos de reglas, JSON de adaptadores, un test de anclas), sin lógica nueva.
