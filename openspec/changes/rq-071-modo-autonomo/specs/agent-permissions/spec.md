## ADDED Requirements

### Requirement: Sin preguntas en modo autónomo
Con `PAUTA_AUTONOMO=1` en el entorno del hook, toda decisión «ask» DEBE (MUST) pasar a «deny» con un motivo que pida dejarlo pendiente y seguir. Un comando que asigne esa variable DEBE (MUST) negarse o preguntarse, sin ablandar un «deny»; nombrarla no es asignarla. Sin ella la política no cambia.

#### Scenario: Acción que preguntaría
- **CUANDO** en el modo el agente ejecuta `gh release create v1`
- **ENTONCES** se niega

#### Scenario: Activarlo desde el shell
- **CUANDO** el agente ejecuta `PAUTA_AUTONOMO=1 claude -p x`
- **ENTONCES** no se ejecuta sin el dueño

### Requirement: Merge comprobado en modo autónomo
En el modo, la política DEBE (MUST) dejar pasar `gh pr merge` solo como línea literal con `--merge --match-head-commit`, hacia `integracion`, desde una rama `feat/` o `fix/` del mismo repositorio, sin cambios pedidos, con el job `check` y todos los checks exitosos, comprobados por el propio hook. Cualquier otro caso se niega.

#### Scenario: Checks en verde
- **CUANDO** el PR cumple las condiciones
- **ENTONCES** la política no pregunta ni niega

#### Scenario: Hacia main, check fallido, pendiente o ausente
- **CUANDO** falta cualquiera de las condiciones o la consulta falla
- **ENTONCES** se niega

### Requirement: Rama de integración en modo autónomo
En el modo, la política DEBE (MUST) dejar pasar la línea literal `git push origin refs/remotes/origin/main:refs/heads/integracion` (solo si ese ref es el `main` del remoto) y `gh pr create` con `--head integracion`, y ningún otro push a esa rama.

#### Scenario: Forzar
- **CUANDO** el agente agrega `--force`
- **ENTONCES** se niega

### Requirement: El destino del push no cambia en modo autónomo
En el modo, el push de una rama de trabajo DEBE (MUST) pasar solo con origen y destino completos y del mismo nombre. La política DEBE (MUST) negar además todo subcomando de git fuera de una lista propia, `git config` que no sea una línea literal de lectura y `git remote` que escriba.

#### Scenario: Push con destino completo
- **CUANDO** el agente ejecuta `git push origin refs/heads/feat/x:refs/heads/feat/x`
- **ENTONCES** la política no pregunta ni niega

#### Scenario: Forma corta
- **CUANDO** el agente ejecuta `git push origin feat/x`
- **ENTONCES** se niega

#### Scenario: Cambiar la configuración
- **CUANDO** el agente ejecuta `git config remote.origin.push refs/heads/feat/x:refs/heads/main`
- **ENTONCES** se niega

#### Scenario: Alias o subcomando disfrazado
- **CUANDO** el agente ejecuta `git p origin HEAD:refs/heads/main` o `git $(echo config) alias.p push`
- **ENTONCES** se niega

### Requirement: Sin main protegida no se mergea
En el modo, la política DEBE (MUST) negar el merge si GitHub no protege `main` con PR obligatorio, incluidos los administradores, y sin push forzado.

#### Scenario: Repositorio sin protección
- **CUANDO** `main` no está protegida o la consulta falla
- **ENTONCES** se niega

### Requirement: env -S se pregunta
En Claude Code, la política DEBE (MUST) preguntar ante `env -S` o `--split-string`, con o sin modo autónomo.

#### Scenario: Orden escondida
- **CUANDO** el agente ejecuta `env -S 'git push origin HEAD:refs/heads/main'`
- **ENTONCES** pide confirmación
