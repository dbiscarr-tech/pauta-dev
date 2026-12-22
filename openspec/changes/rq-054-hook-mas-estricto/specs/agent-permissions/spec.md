## ADDED Requirements

### Requirement: Evasiones baratas del hook en Claude Code
En Claude Code, el hook DEBE (MUST) pedir confirmación cuando la línea esconde el programa o su argumento: `git` con `-c alias.*`, un programa que sale de una expansión (`$( )`, `$VAR`, comillas invertidas), `eval`, `xargs` seguido de `git`, `gh`, `rm` o un gestor de paquetes, y `sh`, `bash`, `zsh` o `dash` con `-c`. NO DEBE (MUST NOT) pedirla por una expansión que solo es un argumento ni por `eval`, `xargs` o `sh -c` que no ejecutan esos programas.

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

### Requirement: Acciones destructivas y de publicación locales en Claude Code
En Claude Code, el hook DEBE (MUST) pedir confirmación para `git reset --hard`, `git clean` sin `-n` ni `--dry-run`, `git branch -D` (y `--delete --force`) y `npm publish`. NO DEBE (MUST NOT) pedirla para `git reset` sin `--hard`, `git clean -n`, `git branch -d` ni `git branch` sin opciones.

#### Scenario: Pérdida de trabajo local
- **CUANDO** el agente intenta ejecutar `git reset --hard HEAD~3`, `git clean -fdx` o `git branch -D main`
- **ENTONCES** pide confirmación

#### Scenario: Publicar un paquete
- **CUANDO** el agente intenta ejecutar `npm publish`
- **ENTONCES** pide confirmación

#### Scenario: Las formas que no pierden nada
- **CUANDO** el agente intenta ejecutar `git reset HEAD file`, `git clean -n`, `git branch -d feat/x` o `git branch`
- **ENTONCES** la política no pide confirmación
