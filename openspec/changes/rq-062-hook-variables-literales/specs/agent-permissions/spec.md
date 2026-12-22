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

## MODIFIED Requirements

### Requirement: Evasiones baratas del hook en Claude Code
En Claude Code, el hook DEBE (MUST) pedir confirmación cuando la línea esconde el programa o su argumento: `git` con un alias o una configuración por línea de comandos o `GIT_CONFIG_*`, un programa cuyo nombre sale de una expansión (salvo el de «Programa en una variable con ruta literal»), `eval`, `xargs` seguido de `git`, `gh`, `rm` o un gestor de paquetes, y un shell con `-c` o sin script. NO DEBE (MUST NOT) pedirla por una expansión que solo es un argumento o parte de una ruta, ni por `eval`, `xargs` o un shell que no ejecutan esos programas, y un `deny` anterior DEBE (MUST) seguir negándose.

#### Scenario: Programa escondido
- **CUANDO** el agente intenta ejecutar `$(echo git) push origin main`, `G=git; $G push origin main`, `eval "git push origin main"` o `echo main | xargs git push origin`
- **ENTONCES** pide confirmación

#### Scenario: Alias de git
- **CUANDO** el agente intenta ejecutar `git -c alias.p=push p origin main`
- **ENTONCES** pide confirmación

#### Scenario: Shell con -c
- **CUANDO** el agente intenta ejecutar `bash -c "git push origin main"`
- **ENTONCES** pide confirmación

#### Scenario: Lo que no esconde nada
- **CUANDO** el agente intenta ejecutar `echo $HOME`, `echo "eval x"`, `ls | xargs echo` o `bash script.sh`
- **ENTONCES** la política no pide confirmación
