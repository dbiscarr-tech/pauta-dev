## Why

RQ-029 (#20). `ia_dev setup` instala la política de permisos en opencode, Codex y Gemini CLI, pero no en Claude Code (`permisos: null`). Desde la 2.1.283, las sesiones de terminal y de VS Code sin modo configurado arrancan en modo automático, así que pedir confirmación para `git push` o `gh` depende de los ajustes de cada persona.

A nivel de usuario, Claude Code solo lee reglas `ask` y `deny` de `settings.json`, que también guarda los ajustes personales, y el instalador no fusiona JSON (RQ-002). En cambio, carga sin configurar nada un plugin puesto en su carpeta de skills, con sus hooks.

## What Changes

- Un plugin propio, `pauta-dev-permisos`, instalado en `{dir}/skills/pauta-dev-permisos/`, con un hook `PreToolUse` sobre `Bash` que aplica la política de siempre: pide confirmación para `git commit`, `git push`, `gh` y `kill` (también `pkill` y `killall`) y niega `git push --force` (también `-f`) y `rm -rf` (también `rm -fr`).
- El hook reconoce el comando aunque vaya encadenado o con opciones antes del subcomando (`git -C <dir> push`).
- Si el hook falla, el comando se bloquea (`onFailure: block`, Claude Code 2.1.295 o posterior).
- `permisos` del adaptador admite una carpeta además de un archivo.
- `README.md` y `GUIA.md` dicen qué se instala, qué no cubre y cómo apagarlo.

## Capabilities

### New Capabilities

### Modified Capabilities

- `agent-permissions`: agrega la instalación de la política en Claude Code.

## Impact

- `agentes/claude-code/` (plugin nuevo y `agente.json`), `src/domain/desired.ts` y sus tests, `src/content.test.ts`, `README.md`, `GUIA.md`, `standards/security.md` (sin cambio de estándar) y `docs/REQUIREMENTS.md`.
- Necesidades del «Proceso en cada funcionalidad»: seguridad (permisos del agente) y entrega (qué instala `setup`).
- Cambia el uso diario: con el perfil `personal`, Claude Code pasa a preguntar en cada `git commit`, también en modo automático; en sesiones sin persona (`claude -p`) esos comandos quedan negados.
