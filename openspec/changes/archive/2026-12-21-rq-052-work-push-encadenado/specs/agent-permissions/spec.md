## MODIFIED Requirements

### Requirement: Push de ramas de trabajo en Claude Code
En Claude Code, el hook NO DEBE (MUST NOT) pedir confirmación cuando la línea entera es un `git push` literal a `origin` de ramas `feat/` o `fix/` con su mismo nombre, con a lo sumo `-C`, las opciones de seguimiento y verbosidad y `2>&1`, precedido solo por pasos literales `cd <ruta>`, `git add <rutas>` y `git commit -m <mensaje simple>` unidos con ` && `. Cualquier otro push DEBE (MUST) pedirla o negarse.

#### Scenario: Rama de trabajo
- **CUANDO** el agente intenta ejecutar `git push -u origin feat/RQ-035-x`
- **ENTONCES** la política no pide confirmación

#### Scenario: Commit y push encadenados
- **CUANDO** el agente intenta ejecutar `git add -A && git commit -qm "feat(RQ-052): x" && git push origin feat/x`
- **ENTONCES** la política no pide confirmación

#### Scenario: Cambio de carpeta y push
- **CUANDO** el agente intenta ejecutar `cd /Users/DiegoBiscar/Proyectos/pauta-dev && git push origin feat/x`
- **ENTONCES** la política no pide confirmación

#### Scenario: Destino fuera de la lista
- **CUANDO** el agente intenta ejecutar `git push origin feat/x:main`, `git push origin feat/x main` o `git push`, solos o tras un `&&`
- **ENTONCES** pide confirmación

#### Scenario: Línea con algo más
- **CUANDO** la línea lleva `;`, `||`, una tubería, una redirección distinta de `2>&1`, variables, una sustitución, un heredoc, un paso que no es `cd`, `git add`, `git commit -m` ni el push, un mensaje con `$`, comillas invertidas o salto de línea, o el push no es el último paso
- **ENTONCES** pide confirmación

#### Scenario: Forzado
- **CUANDO** el agente intenta ejecutar `git add -A && git commit -qm x && git push --force origin feat/x`
- **ENTONCES** se niega
