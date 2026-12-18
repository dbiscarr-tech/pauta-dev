# Spec Delta

## Purpose
Instalar con un solo comando las reglas, los estándares, las skills, los comandos y los permisos de ia_dev en cada agente de código seleccionado, mostrando antes el plan exacto y sin perder lo que el usuario ya tenía.

## ADDED Requirements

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
Al reemplazar un archivo que ya existe en el destino, `ia_dev setup` DEBE (MUST) guardar antes una copia `<nombre>.ia_dev.respaldo-<AAAAMMDD-HHMMSS>` junto al original. Si el destino es un enlace simbólico de `instalar.sh` (apunta dentro de un clon de ia_dev), DEBE (MUST) reemplazar el enlace por la copia sin tocar el archivo al que apuntaba.

#### Scenario: Archivo propio del usuario
- **CUANDO** `~/.codex/AGENTS.md` existe con contenido del usuario y el plan lo reemplaza
- **ENTONCES** queda `~/.codex/AGENTS.md.ia_dev.respaldo-<fecha>` con el contenido anterior, byte a byte

#### Scenario: Migración desde instalar.sh
- **CUANDO** `~/.claude/CLAUDE.md` es un enlace a `~/Proyectos/ia_dev/global/CLAUDE.md`
- **ENTONCES** el enlace se reemplaza por una copia del archivo del paquete
- **Y** `~/Proyectos/ia_dev/global/CLAUDE.md` no cambia

#### Scenario: Destino que no es archivo
- **CUANDO** un destino del plan es un directorio donde se espera un archivo, o un enlace que apunta fuera de un clon de ia_dev
- **ENTONCES** el plan lo marca como bloqueado y no se escribe ningún archivo de ese agente

### Requirement: Manifiesto de lo instalado
Tras escribir, `ia_dev setup` DEBE (MUST) guardar en `~/.ia_dev/manifiesto.json` una sección por agente, y una «común» para estándares y productos, con la versión del paquete, el perfil de contenido y, por cada archivo instalado, su ruta y su hash SHA-256. Al volver a correr `setup`, un archivo cuyo hash coincide con el manifiesto DEBE (MUST) reemplazarse sin respaldo; uno que el usuario cambió DEBE (MUST) respaldarse antes.

#### Scenario: Actualización sin cambios del usuario
- **CUANDO** el usuario instala la versión 0.2.0 sobre la 0.1.0 y no editó los archivos instalados
- **ENTONCES** los archivos se reemplazan sin crear respaldos y el manifiesto registra 0.2.0

#### Scenario: Actualización con un archivo editado
- **CUANDO** el usuario editó a mano una skill instalada y vuelve a correr `setup`
- **ENTONCES** el plan marca esa skill como «editada por el usuario» y la respalda antes de reemplazarla

#### Scenario: Archivos que ya no vienen en el paquete
- **CUANDO** una skill del manifiesto anterior ya no viene en la versión nueva
- **ENTONCES** el plan la lista como «se quita» y se elimina solo si su hash coincide con el manifiesto; si no coincide, se deja y se avisa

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

### Requirement: Ninguna credencial
El instalador NO DEBE (MUST NOT) escribir tokens ni credenciales en ningún archivo, ni pedirlos. El acceso al paquete privado DEBE (MUST) depender solo de la configuración de npm del usuario.

#### Scenario: Instalación del paquete privado
- **CUANDO** el usuario corre `npx @dbiscarr-tech/ia_dev setup` sin acceso a GitHub Packages
- **ENTONCES** falla npm, antes de que corra el instalador, y la documentación explica cómo dar a npm un token con `read:packages` desde una variable de entorno, sin escribirlo en `~/.npmrc` ni en otro archivo
