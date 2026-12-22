# agent-setup Specification

## Purpose
Instalar con un solo comando las reglas, los estándares, las skills, los comandos y los permisos de ia_dev en cada agente de código seleccionado, mostrando antes el plan exacto y sin perder lo que el usuario ya tenía.

## Requirements

### Requirement: Selección de agentes
`ia_dev setup` DEBE (MUST) ofrecer los agentes soportados (Claude Code, opencode, Codex, Gemini CLI, Cursor, GitHub Copilot y Windsurf) en una selección múltiple, marcando cuáles detecta instalados. Detectar un agente NO DEBE (MUST NOT) seleccionarlo por sí solo.

#### Scenario: Agentes detectados sin seleccionar
- **CUANDO** el usuario corre `ia_dev setup` en una terminal y tiene Codex y Cursor instalados
- **ENTONCES** la selección muestra los siete agentes, con Codex y Cursor marcados como detectados
- **Y** ninguno aparece seleccionado

#### Scenario: Agentes elegidos por parámetro
- **CUANDO** el usuario corre `ia_dev setup --agente codex --agente cursor`
- **ENTONCES** no se muestra la selección y el plan incluye solo Codex y Cursor

#### Scenario: Agente desconocido
- **CUANDO** el usuario corre `ia_dev setup --agente vim`
- **ENTONCES** el comando termina con un error que lista los identificadores válidos
- **Y** no escribe ningún archivo

### Requirement: Plan y aprobación
Antes de escribir, `ia_dev setup` DEBE (MUST) mostrar el plan: por agente, cada ruta de destino y si se crea, se reemplaza (con su respaldo) o queda igual. NO DEBE (MUST NOT) escribir ningún archivo sin la aprobación del usuario.

#### Scenario: El usuario aprueba
- **CUANDO** el usuario revisa el plan y lo aprueba
- **ENTONCES** se escriben exactamente los archivos del plan
- **Y** al final se lista qué agentes quedaron instalados y que hay que reiniciarlos

#### Scenario: El usuario rechaza o cancela
- **CUANDO** el usuario rechaza el plan o presiona Ctrl-C en cualquier pregunta
- **ENTONCES** no se escribe ningún archivo y el comando termina con código 0

#### Scenario: Vista previa
- **CUANDO** el usuario corre `ia_dev setup --agente codex --dry-run`
- **ENTONCES** se muestra el plan y no se escribe ningún archivo

#### Scenario: Sin terminal interactiva
- **CUANDO** el comando corre sin terminal (p. ej. en un script) y sin `--yes`
- **ENTONCES** muestra el plan, no escribe nada y termina con código 1 indicando que falta la aprobación

#### Scenario: Aprobación por parámetro exige agentes explícitos
- **CUANDO** el usuario corre `ia_dev setup --yes` sin `--agente`
- **ENTONCES** el comando termina con un error que pide nombrar los agentes y no escribe nada

### Requirement: Respaldo de lo existente
Antes de reemplazar o quitar un archivo, sea del usuario, editado por él o de una versión anterior de ia_dev, `ia_dev setup` DEBE (MUST) guardar una copia en `~/.ia_dev/respaldos/<AAAAMMDD-HHMMSS>/`, conservando la ruta original dentro de esa carpeta, y al terminar DEBE (MUST) informarla. NO DEBE (MUST NOT) sobrescribir un respaldo anterior. Si no puede guardar la copia, NO DEBE (MUST NOT) reemplazar ni quitar el archivo. La carpeta de respaldos DEBE (MUST) quedar accesible solo para el usuario. Si el destino es un enlace simbólico de `instalar.sh` (apunta dentro de un clon de ia_dev), DEBE (MUST) reemplazar el enlace por la copia sin tocar el archivo al que apuntaba.

#### Scenario: Archivo propio del usuario
- **CUANDO** `~/.codex/AGENTS.md` existe con contenido del usuario y el plan lo reemplaza
- **ENTONCES** `~/.ia_dev/respaldos/<fecha>/.codex/AGENTS.md` tiene el contenido anterior, byte a byte

#### Scenario: Actualización sin ediciones
- **CUANDO** se actualiza ia_dev y un archivo instalado, que el usuario no editó, cambia de contenido
- **ENTONCES** la versión anterior queda en la carpeta de respaldos de esa instalación

#### Scenario: Archivo quitado
- **CUANDO** el plan quita un archivo que el paquete ya no trae
- **ENTONCES** queda su copia en la carpeta de respaldos antes de borrarlo

#### Scenario: Nada que reemplazar
- **CUANDO** el plan solo crea archivos o no cambia ninguno
- **ENTONCES** no se crea ninguna carpeta de respaldos

#### Scenario: Migración desde instalar.sh
- **CUANDO** `~/.claude/CLAUDE.md` es un enlace a `~/Proyectos/ia_dev/global/CLAUDE.md`
- **ENTONCES** el enlace se reemplaza por una copia del archivo del paquete
- **Y** `~/Proyectos/ia_dev/global/CLAUDE.md` no cambia

#### Scenario: Destino que no es archivo
- **CUANDO** un destino del plan es un directorio donde se espera un archivo, o un enlace que apunta fuera de un clon de ia_dev
- **ENTONCES** el plan lo marca como bloqueado y no se escribe ningún archivo de ese agente

### Requirement: Manifiesto de lo instalado
Tras escribir, `ia_dev setup` DEBE (MUST) guardar en `~/.ia_dev/manifiesto.json` una sección por agente y carpeta de configuración, y una «común» para estándares y productos por cada carpeta donde quedaron, con la carpeta, la versión del paquete, el perfil de contenido y, por cada archivo instalado, su ruta y su hash SHA-256. Al volver a correr `setup`, un archivo que coincide con lo registrado DEBE (MUST) presentarse en el plan como una versión anterior, y uno que el usuario cambió, como editado; los dos se respaldan antes de reemplazarse.

#### Scenario: Actualización sin cambios del usuario
- **CUANDO** el usuario instala una versión nueva sobre la anterior y no editó los archivos instalados
- **ENTONCES** el plan los marca como «versión anterior de ia_dev» y el manifiesto registra la versión nueva

#### Scenario: Actualización con un archivo editado
- **CUANDO** el usuario editó a mano una skill instalada y vuelve a correr `setup`
- **ENTONCES** el plan marca esa skill como «editada por el usuario» y la respalda antes de reemplazarla

#### Scenario: Archivos que ya no vienen en el paquete
- **CUANDO** una skill del manifiesto anterior ya no viene en la versión nueva
- **ENTONCES** el plan la lista como «se quita» y se elimina, con respaldo, solo si su hash coincide con el manifiesto; si no coincide, se deja y se avisa

### Requirement: Reglas por puntero
Cuando un agente no lee reglas globales desde un archivo, o su archivo tiene un límite menor que las reglas, `ia_dev setup` DEBE (MUST) copiar las reglas completas en `<directorio del agente>/ia_dev/AGENTS.md` y dejarle al agente un puntero: «Antes de cada tarea, lee y sigue las reglas globales de <ruta>.». Si el agente guarda las reglas en su propia aplicación, el plan DEBE (MUST) mostrar el puntero y dónde pegarlo, y NO DEBE (MUST NOT) darlo por instalado.

#### Scenario: Windsurf
- **CUANDO** se instala en Windsurf con el perfil `personal`
- **ENTONCES** `~/.codeium/windsurf/ia_dev/AGENTS.md` contiene las reglas completas
- **Y** `~/.codeium/windsurf/memories/global_rules.md` contiene solo el puntero a ese archivo, con respaldo del contenido anterior si existía

#### Scenario: Cursor
- **CUANDO** se instala en Cursor
- **ENTONCES** `~/.cursor/ia_dev/AGENTS.md` contiene las reglas completas
- **Y** al final se muestra el puntero para pegar en Customize → Rules, marcado como paso pendiente

### Requirement: Adaptación de rutas
Las reglas, estándares y skills hacen referencia a `~/.claude/standards/` y `~/.claude/products/`. Al instalar en un agente cuyo directorio de estándares no es ese, `ia_dev setup` DEBE (MUST) reescribir esas referencias en los archivos Markdown copiados para que apunten a donde quedaron instalados. NO DEBE (MUST NOT) modificar ningún otro texto.

#### Scenario: Directorio de Claude Code alternativo
- **CUANDO** `CLAUDE_CONFIG_DIR=~/.claude-cliente` y se instala en Claude Code
- **ENTONCES** el `CLAUDE.md` instalado apunta a `~/.claude-cliente/standards/…` en vez de `~/.claude/standards/…`

### Requirement: Instalaciones independientes por carpeta
`ia_dev setup` DEBE (MUST) tratar cada par de agente y carpeta de configuración como una instalación distinta. Instalar en una carpeta NO DEBE (MUST NOT) quitar, reemplazar ni dejar de registrar archivos que solo pertenecen a la instalación de otra carpeta. Si un archivo que va a cambiar también pertenece a otra instalación, el plan DEBE (MUST) avisarlo; si queda sin cambios, no hace falta avisar.

#### Scenario: Segunda cuenta de Claude Code
- **CUANDO** hay una instalación en `~/.claude` y se corre `setup` con `CLAUDE_CONFIG_DIR=~/.claude-work`
- **ENTONCES** el plan no quita ni cambia ningún archivo de `~/.claude`
- **Y** el manifiesto registra las dos instalaciones

#### Scenario: Archivo compartido entre carpetas
- **CUANDO** Codex está instalado con `CODEX_HOME=~/.codex` y se instala con `CODEX_HOME=~/.codex-cliente`, que comparte `~/.agents/skills`, una versión que cambia alguna de esas skills
- **ENTONCES** el plan avisa qué archivos compartidos van a cambiar también para la otra instalación
- **Y** tras instalar, `doctor` no los informa como editados en ninguna de las dos

#### Scenario: Manifiesto de una versión anterior
- **CUANDO** el manifiesto no anota carpetas y sus archivos de Claude Code están en `~/.claude-work`
- **ENTONCES** `setup` en `~/.claude` los reconoce como otra instalación y no los quita

### Requirement: Instalación sin credenciales
El instalador NO DEBE (MUST NOT) escribir tokens ni credenciales en ningún archivo, ni pedirlos. Instalarlo DEBE (MUST) depender solo de la configuración de npm del usuario, sin requerir un token.

#### Scenario: Instalación del paquete público
- **CUANDO** el usuario corre `npx pauta-dev@latest setup`
- **ENTONCES** no se le pide ningún token y el instalador no escribe credenciales en ningún archivo

### Requirement: Commit de origen en el manifiesto
Cuando el paquete corre desde un clon de git, `ia_dev setup` DEBE (MUST) registrar en cada sección que escribe el commit de origen (los 12 primeros caracteres de `HEAD`) y la ruta absoluta del clon. NO DEBE (MUST NOT) registrar nada si el paquete no está en un clon de git (p. ej. instalado desde npm) ni fallar por eso, ni modificar el contenido de los archivos instalados para llevar el commit. Un manifiesto sin esos campos DEBE (MUST) seguir leyéndose.

#### Scenario: Instalación desde el clon
- **CUANDO** el usuario corre `ia_dev setup` desde `~/Proyectos/pauta-dev`
- **ENTONCES** cada sección del manifiesto lleva el commit de `HEAD` y la ruta del clon, y los archivos instalados son los mismos que antes

#### Scenario: Instalación desde npm
- **CUANDO** el paquete corre sin carpeta `.git`
- **ENTONCES** `setup` termina igual y el manifiesto no lleva commit ni ruta

#### Scenario: Manifiesto anterior
- **CUANDO** existe un manifiesto sin commit ni ruta
- **ENTONCES** `setup` y `doctor` lo leen sin error y `setup` agrega los campos al volver a escribir
