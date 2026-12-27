# agent-permissions Specification

## Purpose
Definir qué acciones pide confirmar o niega cada agente de código al instalar `ia_dev`, para que las acciones difíciles de deshacer no se ejecuten sin que Diego las apruebe, y cuáles agentes quedan sin permisos instalables y por qué.

## Requirements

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

### Requirement: Instalación sin pisar la configuración del usuario
Los permisos de un agente DEBEN (MUST) instalarse en un archivo propio de `ia_dev` dentro del directorio de reglas o políticas del agente, de modo que NO DEBE (MUST NOT) reemplazarse ni modificarse la configuración personal del usuario. La instalación DEBE (MUST) pasar por el plan, el respaldo y el manifiesto de `ia_dev setup`.

#### Scenario: Instalar los permisos de Codex
- **CUANDO** se ejecuta `ia_dev setup --agente codex` con el perfil `personal`
- **ENTONCES** el plan incluye `~/.codex/rules/ia_dev.rules`
- **Y** `~/.codex/config.toml` no aparece en el plan

### Requirement: Agentes sin permisos instalables
Los agentes cuyos permisos no se pueden instalar en un archivo propio (Cursor, Windsurf y GitHub Copilot CLI) DEBEN (MUST) seguir informados como «por configurar», y el `README.md` DEBE (MUST) decir por qué y qué hacer a mano.

#### Scenario: Instalar en un agente sin permisos
- **CUANDO** se ejecuta `ia_dev setup --agente cursor`
- **ENTONCES** el resumen avisa que ia_dev no trae los permisos de Cursor

### Requirement: Permisos de Claude Code
En Claude Code, `ia_dev setup` DEBE (MUST) instalar la política común como un plugin propio en la carpeta de skills del agente, sin modificar `settings.json`.

#### Scenario: Instalar los permisos
- **CUANDO** se ejecuta `ia_dev setup --agente claude-code` con el perfil `personal`
- **ENTONCES** el plan incluye los archivos de `~/.claude/skills/pauta-dev-permisos/`
- **Y** `~/.claude/settings.json` no aparece en el plan

#### Scenario: Perfil sin permisos
- **CUANDO** se ejecuta `ia_dev setup` con el perfil `base`
- **ENTONCES** el plan no incluye el plugin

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

### Requirement: Otras formas de forzar y de apagar en Claude Code
En Claude Code, el hook DEBE (MUST) negar `git push` con un refspec `+` o con `--mirror`, y DEBE (MUST) pedir confirmación para `claude plugin disable` y `claude plugin uninstall`.

#### Scenario: Forzar con un refspec
- **CUANDO** el agente intenta ejecutar `git push origin +main`
- **ENTONCES** se niega

#### Scenario: Apagar el plugin
- **CUANDO** el agente intenta ejecutar `claude plugin disable pauta-dev-permisos@skills-dir`
- **ENTONCES** pide confirmación

### Requirement: Fallo del hook de permisos
Si el hook no puede ejecutarse o termina con error, Claude Code DEBE (MUST) bloquear el comando en las versiones que lo admiten (2.1.295 o posterior).

#### Scenario: El hook falla
- **CUANDO** el hook no puede ejecutarse
- **ENTONCES** el comando no se ejecuta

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

### Requirement: Instalar o ejecutar un paquete nuevo en Claude Code
En Claude Code, el hook DEBE (MUST) pedir confirmación cuando una línea instala, crea desde, enlaza o descarga un paquete por nombre con `npm`, `pnpm`, `yarn`, `bun` o `corepack`, o ejecuta uno que no está en `node_modules/.bin` con `npx`, `npm exec` o `bunx`, y cuando intenta apagar `ignore-scripts`. NO DEBE (MUST NOT) pedirla para `npm ci`, `install` sin nombre ni lo ya instalado.

#### Scenario: Paquete por nombre
- **CUANDO** el agente intenta ejecutar `npm install zod`, `npm i -D zod`, `pnpm add zod` o `yarn add zod`
- **ENTONCES** pide confirmación

#### Scenario: Ejecución sin instalar
- **CUANDO** el agente intenta ejecutar `npx cowsay hola` y `cowsay` no está en `node_modules/.bin` del directorio de trabajo
- **ENTONCES** pide confirmación

#### Scenario: Lo ya instalado
- **CUANDO** el agente intenta ejecutar `npm ci`, `npm install`, `yarn install` o `npx tsc` con `tsc` en `node_modules/.bin`
- **ENTONCES** la política no pide confirmación

#### Scenario: Envuelto o encadenado
- **CUANDO** la instalación va tras `cd x &&`, `env X=1`, `sudo` o dentro de `$( )`
- **ENTONCES** pide confirmación, como cada comando de la línea

#### Scenario: Create, link y dlx
- **CUANDO** el agente intenta ejecutar `npm create vite`, `npm link zod` o `pnpm dlx tsc`
- **ENTONCES** pide confirmación, aunque `tsc` esté en `node_modules/.bin`, porque `dlx` siempre descarga

#### Scenario: Opciones que desplazan el nombre
- **CUANDO** el agente intenta ejecutar `npm --tag latest install evil-pkg`, `yarn workspace web add evil-pkg` o `corepack pnpm add evil`
- **ENTONCES** pide confirmación

#### Scenario: Apagar ignore-scripts
- **CUANDO** el agente intenta ejecutar `npm ci --ignore-scripts=false`, `npm_config_ignore_scripts=false npm ci` o `npm config set ignore-scripts false`
- **ENTONCES** pide confirmación

#### Scenario: Sin paquete
- **CUANDO** el agente intenta ejecutar `npm init -y`, `npm link`, `npm install --omit dev` o `npm run build -- --watch`
- **ENTONCES** la política no pide confirmación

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

### Requirement: Heredoc dudoso en Claude Code
En Claude Code, el hook DEBE (MUST) pedir confirmación cuando no puede saber con certeza dónde empieza o termina un heredoc como lo lee el shell. Esta regla NO DEBE (MUST NOT) quitar una pregunta ni una negación que el hook ya daba, y un heredoc corriente con su cierre exacto NO DEBE (MUST NOT) provocar una pregunta por sí mismo.

#### Scenario: Delimitador que no es una palabra simple
- **CUANDO** el delimitador va partido por comillas o barra (`E"F"`), o lleva caracteres que el hook no reconoce (`<<!`)
- **ENTONCES** pide confirmación

#### Scenario: Cierre que no es exacto
- **CUANDO** el heredoc no tiene cierre, o antes de él hay una línea que solo se le parece (con espacios, o que no empieza en el inicio de la línea)
- **ENTONCES** pide confirmación

#### Scenario: Cuerpo sin comillas que cambia las líneas
- **CUANDO** el delimitador va sin comillas y el cuerpo tiene una línea terminada en `\`, una sustitución precedida por `\\` o una sustitución que no se cierra en su línea
- **ENTONCES** pide confirmación

#### Scenario: `<<` que no abre un heredoc
- **CUANDO** `<<` aparece dentro de `${…}` o de `[…]` (`a[1<<2]=3`)
- **ENTONCES** pide confirmación

#### Scenario: Contexto en que el shell corta distinto
- **CUANDO** el heredoc va dentro de comillas invertidas, el `<<` está partido por una continuación, o el shell puede cerrarlo en otro punto dentro de `$( )` o `<( )`
- **ENTONCES** pide confirmación

#### Scenario: Heredoc corriente
- **CUANDO** el agente ejecuta `cat <<EOF > notas.txt` o `git commit -m "$(cat <<'EOF' …)"` con su cierre exacto
- **ENTONCES** la regla no agrega ninguna pregunta

#### Scenario: Una negación se mantiene
- **CUANDO** la línea tiene un heredoc dudoso y además `git push --force`
- **ENTONCES** se niega, no solo pregunta

### Requirement: Sustitución dudosa en Claude Code
El hook DEBE (MUST) pedir confirmación cuando no puede saber con certeza dónde termina una sustitución de comandos o qué parte de una agrupación se ejecuta. NO DEBE (MUST NOT) quitar por ello una negación ni cambiar la lectura del resto de la línea.

#### Scenario: Dos subshells que parecen aritmética
- **CUANDO** una línea abre `((` o `$((` y el paréntesis interior se cierra antes del final, o dentro hay comillas o `\`
- **ENTONCES** el hook pide confirmación

#### Scenario: Dentro de comillas invertidas
- **CUANDO** hay otra comilla invertida escapada fuera de comillas simples, un `\$(` entre comillas dobles, un comentario o un texto entre comillas simples con una comilla invertida, o una comilla simple sin cerrar
- **ENTONCES** el hook pide confirmación

#### Scenario: Un `)` que puede no cerrar la sustitución
- **CUANDO** dentro de `$( )`, `<( )` o `>( )` hay un `case` al comienzo de una orden (o tras `time`, `function`, `repeat`, `nocorrect` o como `{case`), o un paréntesis sin comillas dentro de `${…}`
- **ENTONCES** el hook pide confirmación

#### Scenario: `${…}` que el hook puede leer como texto
- **CUANDO** un `#` dentro de `${…}` o `[…]` se leería como comentario, o hay comillas dobles anidadas en `"${…}"` en una línea con `'`, `#`, `(` o `<<`
- **ENTONCES** el hook pide confirmación

#### Scenario: Sustitución corriente
- **CUANDO** una línea usa `$( )`, comillas invertidas, `${…}` o aritmética sin esas formas
- **ENTONCES** el hook decide igual que sin esta regla

#### Scenario: Una negación se mantiene
- **CUANDO** una línea dudosa contiene además una orden negada
- **ENTONCES** el hook la niega

### Requirement: Quitar los permisos se confirma aparte
Cuando un plan quita todos los archivos de permisos instalados de un agente, `ia_dev setup` DEBE (MUST) avisarlo al final del plan, con el agente y su carpeta, y NO DEBE (MUST NOT) aplicarlo sin una confirmación propia de eso o un `--perfil` nombrado junto a `--yes`.

#### Scenario: Aviso en el plan
- **CUANDO** se instala `base` sobre `personal` en Claude Code, también con `--dry-run`
- **ENTONCES** el plan termina avisando que la carpeta quedará sin los permisos de pauta-dev y que las sesiones abiertas deben reiniciarse

#### Scenario: Se rechaza la segunda confirmación
- **CUANDO** el usuario aprueba el plan y no confirma que quiere quitar los permisos
- **ENTONCES** no se escribe ningún archivo y el comando termina con código 0

#### Scenario: Se confirma
- **CUANDO** el usuario confirma las dos preguntas
- **ENTONCES** se aplica el plan completo

#### Scenario: Sin preguntas y con el perfil nombrado
- **CUANDO** se corre `ia_dev setup --agente claude-code --perfil base --yes`
- **ENTONCES** se aplica y el aviso queda en la salida

#### Scenario: Sin preguntas y sin perfil nombrado
- **CUANDO** un plan de `--yes` sin `--perfil` quitaría los permisos
- **ENTONCES** no escribe nada y termina con código 1 pidiendo `--perfil`

#### Scenario: Cambios dentro del hook
- **CUANDO** una versión nueva del paquete quita uno de los archivos del hook y conserva los demás
- **ENTONCES** no hay aviso ni segunda confirmación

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
