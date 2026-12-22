## ADDED Requirements

### Requirement: Evasiones baratas del hook en Claude Code
En Claude Code, el hook DEBE (MUST) pedir confirmación cuando la línea esconde el programa o su argumento: `git` con un alias o una configuración por línea de comandos o `GIT_CONFIG_*`, un programa cuyo nombre sale de una expansión, `eval`, `xargs` seguido de `git`, `gh`, `rm` o un gestor de paquetes, y un shell con `-c` o sin script. NO DEBE (MUST NOT) pedirla por una expansión que solo es un argumento o parte de una ruta, ni por `eval`, `xargs` o un shell que no ejecutan esos programas, y un `deny` anterior DEBE (MUST) seguir negándose.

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
En Claude Code, el hook DEBE (MUST) pedir confirmación para `git reset --hard`, `git clean` sin dry-run, `git branch -D` (y `--delete --force`, también abreviados) y `npm publish` (también abreviado), `unpublish` y `deprecate`. NO DEBE (MUST NOT) pedirla para `git reset` sin `--hard`, `git clean -n`, `git branch -d` ni `git branch` sin opciones.

#### Scenario: Pérdida de trabajo local
- **CUANDO** el agente intenta ejecutar `git reset --hard HEAD~3`, `git clean -fdx` o `git branch -D main`
- **ENTONCES** pide confirmación

#### Scenario: Publicar un paquete
- **CUANDO** el agente intenta ejecutar `npm publish`
- **ENTONCES** pide confirmación

#### Scenario: Las formas que no pierden nada
- **CUANDO** el agente intenta ejecutar `git reset HEAD file`, `git clean -n`, `git branch -d feat/x` o `git branch`
- **ENTONCES** la política no pide confirmación

#### Scenario: Un deny anterior con un alias delante
- **CUANDO** el agente intenta ejecutar `git -c alias.x=y push --force origin main` o `git --config-env=alias.x=Y push origin +main`
- **ENTONCES** se niega, no solo pregunta

#### Scenario: Alias por configuración
- **CUANDO** el agente intenta ejecutar `GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=alias.p GIT_CONFIG_VALUE_0=push git p -f` o `git -c include.path=/tmp/x status`
- **ENTONCES** pide confirmación

#### Scenario: Shell que lee de la entrada
- **CUANDO** el agente intenta ejecutar `echo "git push -f" | sh` o `bash <<EOF`
- **ENTONCES** pide confirmación, y `bash script.sh` o `bash --version` no

#### Scenario: Variable dentro de una ruta
- **CUANDO** el agente intenta ejecutar `$HOME/bin/foo` o `${CLAUDE_PLUGIN_ROOT}/x.sh a`
- **ENTONCES** la política no pide confirmación
