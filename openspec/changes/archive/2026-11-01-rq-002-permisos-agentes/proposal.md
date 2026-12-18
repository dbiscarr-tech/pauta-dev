# Proposal

## Why

RQ-002 (#54). La política de permisos de `ia_dev` (pedir confirmación para `git commit`, `git push`, `gh` y `kill`; negar `git push --force` y `rm -rf`) solo se instala en opencode. Los otros cinco agentes figuran «por configurar» y cada uno depende de que Diego la copie a mano. Quien lo usa es Diego, al instalar `ia_dev setup` en un agente que no es Claude Code ni opencode; la tarea es que el agente pida confirmación antes de las acciones difíciles de deshacer sin configurar nada aparte.

La verificación en la documentación vigente (2026-11-01) separa los agentes en dos grupos:
- **Codex** (`~/.codex/rules/*.rules`, `prefix_rule` con `allow`, `prompt` o `forbidden`) y **Gemini CLI** (`~/.gemini/policies/*.toml`, `[[rule]]` con `commandPrefix` y `allow`, `ask_user` o `deny`) cargan sus reglas desde un archivo propio, que el instalador ya sabe copiar (`permisos` con `origen` y `destino`) sin tocar la configuración del usuario.
- **Cursor** (`~/.cursor/cli-config.json`) y **Windsurf** (claves `windsurf.cascadeCommandsAllowList` y `DenyList` dentro de los ajustes de la app) guardan los permisos en un archivo que también tiene los ajustes personales: instalarlos exigiría fusionar JSON, que el instalador no hace. **GitHub Copilot (CLI)** solo admite `--deny-tool` por sesión; no tiene un archivo persistente para negar comandos.

## What Changes

- Permisos de Codex: `agentes/codex/ia_dev.rules`, instalado en `{dir}/rules/ia_dev.rules`.
- Permisos de Gemini CLI: `agentes/gemini-cli/ia_dev.toml`, instalado en `{dir}/policies/ia_dev.toml`.
- Ambos se declaran en su `agente.json` (`permisos`) y los instala `ia_dev setup` con su plan, respaldo y manifiesto, sin código nuevo en el instalador.
- Cursor, Windsurf y Copilot (CLI) siguen «por configurar», pero la tabla del `README.md` y las notas de su `agente.json` dicen por qué y qué hay que hacer a mano.
- Tests: ambos archivos cubren las mismas acciones que `opencode.jsonc` (pedir confirmación para `git commit`, `git push`, `gh` y `kill`; negar `git push --force` y `rm -rf`).
- Fuera de alcance: fusionar JSON en archivos con ajustes del usuario (Cursor, Windsurf) y un wrapper para los flags de Copilot; si se quiere cubrirlos, va en otro RQ.

## Capabilities

### New Capabilities

- `agent-permissions`: qué acciones piden confirmación o se niegan en cada agente y cómo se instalan.

### Modified Capabilities

## Impact

- `agentes/codex/` y `agentes/gemini-cli/` (archivos de permisos y `agente.json`), `agentes/cursor|windsurf|copilot/agente.json` (notas), `README.md` (tabla de agentes), `src/content.test.ts` y `docs/REQUIREMENTS.md`.
- Necesidades del «Proceso en cada funcionalidad»: seguridad (política de permisos de los agentes) y entrega (qué instala `setup`); ninguna otra.
- Se instala en cada agente con `ia_dev setup`; no cambia el instalador.
