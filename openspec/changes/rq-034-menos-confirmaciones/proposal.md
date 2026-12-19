## Why

RQ-034 (#32). El dueño: «me pregunta confirmaciones demasiado, lo que enlentece el trabajo». La política de permisos pide confirmación en cada `git commit` y en cualquier `gh`, aunque solo lea, mientras el método manda un commit por tarea. Al pasar por el hook de Claude Code los 10.989 comandos de las sesiones de 21 días (simulación: el hook se instaló después), habría preguntado unas 1.840 veces: 870 en comandos con commit y unas 630 en lecturas con `gh`. Con la política nueva la misma simulación da unas 810 preguntas (cerca de 55 % menos): 450 de ellas por `git push`, que antes quedaba oculto en comandos `commit && push`.

Además, el método dice cuándo preguntar, pero no cuándo seguir sin hacerlo, y el agente ofrece en el chat pasos que no cambian nada («dime si quieres que lo mida»).

## What Changes

- La política común deja de pedir confirmación para `git commit` y para los comandos `gh` de solo lectura, en Claude Code, opencode, Codex y Gemini CLI. Sigue pidiéndola para `git push`, el resto de `gh`, `kill`, `pkill` y `killall`, y sigue negando el push forzado y `rm -rf`.
- `global/METODO.md`: lo de solo lectura, o local y reversible dentro de la tarea pedida, se hace sin preguntar y se informa después.
- `README.md` y `GUIA.md` dicen la política nueva.

## Capabilities

### New Capabilities

### Modified Capabilities

- `agent-permissions`: cambia qué pide confirmación.
- `agent-privileges`: agrega cuándo el agente sigue sin preguntar.

## Impact

- `agentes/{claude-code,opencode,codex,gemini-cli}/`, `global/METODO.md`, `README.md`, `GUIA.md` y sus tests.
- Necesidades: seguridad (permisos del agente) y entrega (qué instala `setup`).
- Revierte la confirmación en cada commit que el dueño aprobó en RQ-029. Ya no habrá control técnico sobre un commit en `main`; queda la norma del método, y el `push` sigue preguntando.
- No cambian la aprobación de la propuesta de OpenSpec, el merge ni los hallazgos que esperan al dueño.
