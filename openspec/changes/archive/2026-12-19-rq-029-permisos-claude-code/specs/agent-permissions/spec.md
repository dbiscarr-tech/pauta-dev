## ADDED Requirements

### Requirement: Permisos de Claude Code
En Claude Code, `ia_dev setup` DEBE (MUST) instalar la política común como un plugin propio en la carpeta de skills del agente, sin modificar `settings.json`.

#### Scenario: Instalar los permisos
- **CUANDO** se ejecuta `ia_dev setup --agente claude-code` con el perfil `personal`
- **ENTONCES** el plan incluye los archivos de `~/.claude/skills/pauta-dev-permisos/`
- **Y** `~/.claude/settings.json` no aparece en el plan

#### Scenario: Perfil sin permisos
- **CUANDO** se ejecuta `ia_dev setup` con el perfil `base`
- **ENTONCES** el plan no incluye el plugin

### Requirement: Reconocimiento del comando en Claude Code
El hook DEBE (MUST) aplicar la política a cada comando de una línea encadenada, también con variables de entorno u opciones globales de `git` antes del subcomando, y NO DEBE (MUST NOT) decidir sobre los demás comandos.

#### Scenario: Opciones antes del subcomando
- **CUANDO** el agente intenta ejecutar `git -C ../otro push --force`
- **ENTONCES** se niega

#### Scenario: Comando encadenado
- **CUANDO** el agente intenta ejecutar `npm test && git commit -m x`
- **ENTONCES** pide confirmación

#### Scenario: Comando fuera de la política
- **CUANDO** el agente intenta ejecutar `git status`
- **ENTONCES** el hook no responde y siguen los permisos propios de Claude Code

### Requirement: Otras formas de forzar y de apagar en Claude Code
En Claude Code, el hook DEBE (MUST) negar `git push` con un refspec `+` o con `--mirror`, y DEBE (MUST) pedir confirmación para `claude plugin disable` y `claude plugin uninstall`.

#### Scenario: Forzar con un refspec
- **CUANDO** el agente intenta ejecutar `git push origin +main`
- **ENTONCES** se niega

#### Scenario: Apagar el plugin
- **CUANDO** el agente intenta ejecutar `claude plugin disable pauta-dev-permisos@skills-dir`
- **ENTONCES** pide confirmación

### Requirement: Fallo del hook de permisos
Si el hook no puede ejecutarse o termina con error, Claude Code DEBE (MUST) bloquear el comando en las versiones que lo admiten (2.1.295 o posterior).

#### Scenario: El hook falla
- **CUANDO** el hook no puede ejecutarse
- **ENTONCES** el comando no se ejecuta
