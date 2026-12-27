# Spec Delta

## ADDED Requirements

### Requirement: Flujo rutinario de gh en Claude Code
En Claude Code, el hook NO DEBE (MUST NOT) pedir confirmación cuando la línea entera es un `gh` literal de la lista cerrada (crear o editar issues y PR; agregar o mover tarjetas del tablero) con las opciones permitidas, ejecutado en la carpeta del proyecto de la sesión. Cualquier otra forma DEBE (MUST) pedirla.

#### Scenario: Crear un issue
- **CUANDO** en la carpeta del proyecto, el agente ejecuta `gh issue create --title "x" --label backlog --body-file /tmp/x.md`
- **ENTONCES** la política no pide confirmación

#### Scenario: Editar un PR y mover la tarjeta
- **CUANDO** el agente ejecuta `gh pr edit 121 --title "x"` o `gh project item-edit` con los cuatro identificadores de una columna
- **ENTONCES** la política no pide confirmación

#### Scenario: Otro destino
- **CUANDO** la línea lleva `--repo` o `-R`, una URL como issue o PR, un `--owner` distinto al de `--url`, o se ejecuta fuera de la carpeta del proyecto o tras un `cd`
- **ENTONCES** pide confirmación

#### Scenario: Línea con algo más
- **CUANDO** la línea encadena, redirige (salvo `2>&1`), o lleva variables, sustituciones, un heredoc o una opción fuera de la lista, como una etiqueta al editar o en `gh pr create`
- **ENTONCES** pide confirmación

#### Scenario: Línea larga que no calza
- **CUANDO** una línea con decenas de opciones termina en `; git push --force`
- **ENTONCES** se niega dentro del plazo del hook

#### Scenario: Acciones que siguen preguntando
- **CUANDO** el agente ejecuta `gh pr merge`, `gh issue delete`, `gh release create`, `gh secret set` o `gh api`
- **ENTONCES** pide confirmación

## MODIFIED Requirements

### Requirement: Política común de permisos
Cada agente cuyos permisos instala `ia_dev setup` DEBE (MUST) pedir confirmación para `git push` (salvo en Claude Code el de ramas de trabajo), los comandos `gh` que no son de solo lectura (salvo en Claude Code el flujo rutinario) y `kill`, y DEBE (MUST) negar `git push --force` (también con `-f`) y `rm -rf` (también `rm -fr`). Los demás comandos, incluido `git commit`, NO DEBEN (MUST NOT) quedar detenidos por esta política.

#### Scenario: Acción que pide confirmación
- **CUANDO** un agente con la política instalada intenta ejecutar `git push origin main`
- **ENTONCES** el agente pide confirmación antes de ejecutarlo

#### Scenario: Commit local
- **CUANDO** un agente con la política instalada intenta ejecutar `git commit -m x`
- **ENTONCES** la política no pide confirmación

#### Scenario: Acción negada
- **CUANDO** un agente con la política instalada intenta ejecutar `git push --force`
- **ENTONCES** el agente lo niega sin ofrecer ejecutarlo

### Requirement: Lecturas con gh
La política NO DEBE (MUST NOT) pedir confirmación para los comandos `gh` de una lista cerrada de solo lectura, y DEBE (MUST) pedirla para cualquier otro, salvo en Claude Code el flujo rutinario. Un agente que no pueda expresar la lista sin dejar huecos DEBE (MUST) seguir preguntando en todo `gh`, y el `README.md` DEBE (MUST) decirlo.

#### Scenario: Lectura
- **CUANDO** el agente intenta ejecutar `gh pr checks 31`
- **ENTONCES** la política no pide confirmación

#### Scenario: Escritura o comando desconocido
- **CUANDO** el agente intenta ejecutar `gh pr merge 31` o `gh api user`
- **ENTONCES** pide confirmación

### Requirement: Push de ramas de trabajo en Claude Code
En Claude Code, el hook NO DEBE (MUST NOT) pedir confirmación cuando la línea entera es un `git push` literal a `origin` de ramas `feat/`, `fix/` o `docs/` con su mismo nombre, con a lo sumo `-C`, las opciones de seguimiento y verbosidad y `2>&1`, precedido solo por pasos literales `cd <ruta>`, `git add <rutas>` y `git commit -m <mensaje simple>` unidos con ` && `. Cualquier otro push DEBE (MUST) pedirla o negarse.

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

#### Scenario: Rama de documentación
- **CUANDO** el agente intenta ejecutar `git push origin docs/RQ-068-backlog`
- **ENTONCES** la política no pide confirmación
