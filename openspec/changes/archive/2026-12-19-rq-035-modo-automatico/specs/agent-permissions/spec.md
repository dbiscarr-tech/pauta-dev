## MODIFIED Requirements

### Requirement: Política común de permisos
Cada agente cuyos permisos instala `ia_dev setup` DEBE (MUST) pedir confirmación para `git push` (salvo el de ramas de trabajo en Claude Code), los comandos `gh` que no son de solo lectura y `kill`, y DEBE (MUST) negar `git push --force` (también con `-f`) y `rm -rf` (también `rm -fr`). Los demás comandos, incluido `git commit`, NO DEBEN (MUST NOT) quedar detenidos por esta política.

#### Scenario: Acción que pide confirmación
- **CUANDO** un agente con la política instalada intenta ejecutar `git push origin main`
- **ENTONCES** el agente pide confirmación antes de ejecutarlo

#### Scenario: Commit local
- **CUANDO** un agente con la política instalada intenta ejecutar `git commit -m x`
- **ENTONCES** la política no pide confirmación

#### Scenario: Acción negada
- **CUANDO** un agente con la política instalada intenta ejecutar `git push --force`
- **ENTONCES** el agente lo niega sin ofrecer ejecutarlo

## ADDED Requirements

### Requirement: Push de ramas de trabajo en Claude Code
En Claude Code, el hook NO DEBE (MUST NOT) pedir confirmación cuando la línea entera es un `git push` literal a `origin` de ramas `feat/` o `fix/` con su mismo nombre, con a lo sumo `-C`, las opciones de seguimiento y verbosidad y `2>&1`. Cualquier otro push DEBE (MUST) pedirla o negarse.

#### Scenario: Rama de trabajo
- **CUANDO** el agente intenta ejecutar `git push -u origin feat/RQ-035-x`
- **ENTONCES** la política no pide confirmación

#### Scenario: Destino fuera de la lista
- **CUANDO** el agente intenta ejecutar `git push origin feat/x:main`, `git push origin feat/x main` o `git push`
- **ENTONCES** pide confirmación

#### Scenario: Línea con algo más
- **CUANDO** el push va encadenado, redirigido, entre comillas, con variables o con una sustitución
- **ENTONCES** pide confirmación

#### Scenario: Forzado
- **CUANDO** el agente intenta ejecutar `git push --force origin feat/x`
- **ENTONCES** se niega
