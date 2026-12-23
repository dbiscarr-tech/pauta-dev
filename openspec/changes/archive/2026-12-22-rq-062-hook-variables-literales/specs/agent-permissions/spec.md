## ADDED Requirements

### Requirement: Programa en una variable con ruta literal en Claude Code
En Claude Code, el hook DEBE (MUST) juzgar `$NOMBRE` como su ruta escrita solo si la línea empieza (tras un `cd` a lo sumo) asignando a un nombre de una o dos mayúsculas una ruta absoluta literal que no ejecute otro programa, el nombre solo vuelve como expansión y todo otro programa es de una lista que no cambia variables. Si no, DEBE (MUST) seguir preguntando. Es la única excepción a preguntar por un programa que sale de una expansión.

#### Scenario: Ruta literal
- **CUANDO** el agente intenta ejecutar `U=/tmp/x/ui; $U 8773 a; ${U} 8773 b | grep x`
- **ENTONCES** la política no pide confirmación

#### Scenario: El programa resuelto está en la política
- **CUANDO** el agente intenta ejecutar `U=/usr/bin/git; $U push origin main`, `U=/usr/bin/git; $U push --force` o `U=/bin/sh; $U -c "x"`
- **ENTONCES** pide confirmación, niega y pide confirmación

#### Scenario: Valor o nombre que no sirven
- **CUANDO** el agente intenta ejecutar `G=git; $G push`, `U=$(which git); $U push`, `argv=/tmp/ui; $argv a`, `URL=/tmp/ui; $URL a` o `U=/usr/bin/env; $U git push`
- **ENTONCES** pide confirmación

#### Scenario: Asignación que puede no valer
- **CUANDO** la asignación va tras `cd x &&`, `||`, `if`, una tubería o un espacio duro, o le sigue `&&`
- **ENTONCES** pide confirmación

#### Scenario: Algo que puede cambiar la variable
- **CUANDO** el nombre aparece de otra forma (también con la línea continuada), la línea menciona `IFS` o usa otro programa, como `printf -vU git`, `read U\I`, `export`, `unset -m`, `set`, `[[` o `source`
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
