## MODIFIED Requirements

### Requirement: Política común de permisos
Cada agente cuyos permisos instala `ia_dev setup` DEBE (MUST) pedir confirmación para `git push`, los comandos `gh` que no son de solo lectura y `kill`, y DEBE (MUST) negar `git push --force` (también con `-f`) y `rm -rf` (también `rm -fr`). Los demás comandos, incluido `git commit`, NO DEBEN (MUST NOT) quedar detenidos por esta política.

#### Scenario: Acción que pide confirmación
- **CUANDO** un agente con la política instalada intenta ejecutar `git push origin main`
- **ENTONCES** el agente pide confirmación antes de ejecutarlo

#### Scenario: Commit local
- **CUANDO** un agente con la política instalada intenta ejecutar `git commit -m x`
- **ENTONCES** la política no pide confirmación

#### Scenario: Acción negada
- **CUANDO** un agente con la política instalada intenta ejecutar `git push --force`
- **ENTONCES** el agente lo niega sin ofrecer ejecutarlo

### Requirement: Reconocimiento del comando en Claude Code
El hook DEBE (MUST) aplicar la política a cada comando de una línea encadenada, también con variables de entorno u opciones globales de `git` antes del subcomando, y NO DEBE (MUST NOT) decidir sobre los demás comandos.

#### Scenario: Opciones antes del subcomando
- **CUANDO** el agente intenta ejecutar `git -C ../otro push --force`
- **ENTONCES** se niega

#### Scenario: Comando encadenado
- **CUANDO** el agente intenta ejecutar `npm test && git push`
- **ENTONCES** pide confirmación

#### Scenario: Comando fuera de la política
- **CUANDO** el agente intenta ejecutar `git status`
- **ENTONCES** el hook no responde y siguen los permisos propios de Claude Code

## ADDED Requirements

### Requirement: Lecturas con gh
La política NO DEBE (MUST NOT) pedir confirmación para los comandos `gh` de una lista cerrada de solo lectura, y DEBE (MUST) pedirla para cualquier otro. Un agente que no pueda expresar la lista sin dejar huecos DEBE (MUST) seguir preguntando en todo `gh`, y el `README.md` DEBE (MUST) decirlo.

#### Scenario: Lectura
- **CUANDO** el agente intenta ejecutar `gh pr checks 31`
- **ENTONCES** la política no pide confirmación

#### Scenario: Escritura o comando desconocido
- **CUANDO** el agente intenta ejecutar `gh pr merge 31` o `gh api user`
- **ENTONCES** pide confirmación

#### Scenario: Mostrar el token
- **CUANDO** el agente intenta ejecutar `gh auth status --show-token`
- **ENTONCES** pide confirmación
