# agent-permissions Specification

## Purpose
Definir qué acciones pide confirmar o niega cada agente de código al instalar `ia_dev`, para que las acciones difíciles de deshacer no se ejecuten sin que Diego las apruebe, y cuáles agentes quedan sin permisos instalables y por qué.

## Requirements

### Requirement: Política común de permisos
Cada agente cuyos permisos instala `ia_dev setup` DEBE (MUST) pedir confirmación para `git commit`, `git push`, los comandos `gh` y `kill`, y DEBE (MUST) negar `git push --force` (también con `-f`) y `rm -rf` (también `rm -fr`). Los demás comandos NO DEBEN (MUST NOT) quedar bloqueados por esta política.

#### Scenario: Acción que pide confirmación
- **CUANDO** un agente con la política instalada intenta ejecutar `git push origin main`
- **ENTONCES** el agente pide confirmación antes de ejecutarlo

#### Scenario: Acción negada
- **CUANDO** un agente con la política instalada intenta ejecutar `git push --force`
- **ENTONCES** el agente lo niega sin ofrecer ejecutarlo

### Requirement: Instalación sin pisar la configuración del usuario
Los permisos de un agente DEBEN (MUST) instalarse en un archivo propio de `ia_dev` dentro del directorio de reglas o políticas del agente, de modo que NO DEBE (MUST NOT) reemplazarse ni modificarse la configuración personal del usuario. La instalación DEBE (MUST) pasar por el plan, el respaldo y el manifiesto de `ia_dev setup`.

#### Scenario: Instalar los permisos de Codex
- **CUANDO** se ejecuta `ia_dev setup --agente codex` con el perfil `personal`
- **ENTONCES** el plan incluye `~/.codex/rules/ia_dev.rules`
- **Y** `~/.codex/config.toml` no aparece en el plan

### Requirement: Agentes sin permisos instalables
Los agentes cuyos permisos no se pueden instalar en un archivo propio (Cursor, Windsurf y GitHub Copilot CLI) DEBEN (MUST) seguir informados como «por configurar», y el `README.md` DEBE (MUST) decir por qué y qué hacer a mano.

#### Scenario: Instalar en un agente sin permisos
- **CUANDO** se ejecuta `ia_dev setup --agente cursor`
- **ENTONCES** el resumen avisa que ia_dev no trae los permisos de Cursor
