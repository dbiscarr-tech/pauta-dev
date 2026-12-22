## ADDED Requirements

### Requirement: Programa en una variable con ruta literal en Claude Code
En Claude Code, cuando la línea empieza asignando a una variable una ruta absoluta literal y el nombre solo vuelve a aparecer como expansión, el hook DEBE (MUST) juzgar `$NOMBRE` en posición de programa como si la ruta estuviera escrita en su lugar. En cualquier otro caso DEBE (MUST) seguir preguntando. Esto es la única excepción a la pregunta por un programa que sale de una expansión.

#### Scenario: Ruta literal
- **CUANDO** el agente intenta ejecutar `U=/tmp/x/ui; $U 8773 a; ${U} 8773 b` o `cd /tmp/x` y en otra línea la asignación y la llamada
- **ENTONCES** la política no pide confirmación

#### Scenario: El programa resuelto está en la política
- **CUANDO** el agente intenta ejecutar `U=/usr/bin/git; $U push origin main`, `U=/usr/bin/git; $U push --force` o `U=/bin/sh; $U -c "x"`
- **ENTONCES** pide confirmación, niega y pide confirmación

#### Scenario: Valor que no es una ruta literal
- **CUANDO** el agente intenta ejecutar `G=git; $G push`, `U=$(which git); $U push`, `U=/a/$X; $U` o `U="/a b"; $U`
- **ENTONCES** pide confirmación

#### Scenario: Asignación que puede no valer
- **CUANDO** la asignación va tras `cd x &&`, `||`, `if` o una tubería, le sigue `&&`, el nombre es uno que el shell cambia solo (`_`, `REPLY`, `PWD`), la ruta es la de un envoltorio (`env`, `sudo`, `xargs`), o el nombre aparece en otra asignación, `read`, `for`, `unset`, `printf -v`, o la línea usa `source`, `.` o `IFS`
- **ENTONCES** pide confirmación
