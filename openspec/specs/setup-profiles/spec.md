# setup-profiles Specification

## Purpose
Elegir qué parte de ia_dev se instala (perfil de contenido) y en qué directorio de configuración de cada agente (perfil del agente), para usar el mismo paquete en lo personal y en una versión pública sin preferencias personales.

## Requirements

### Requirement: Perfil de contenido
Cada perfil de contenido DEBE (MUST) declararse en `perfiles/<nombre>.json` con las partes que instala (reglas globales como una lista de archivos, estándares, productos, skills por nombre, comandos y permisos). El paquete DEBE (MUST) traer los perfiles `personal` y `base`. `ia_dev setup` DEBE (MUST) instalar solo lo que declara el perfil elegido. Cuando `reglas` lista más de un archivo, el archivo de reglas instalado DEBE (MUST) ser su concatenación en el orden de la lista.

#### Scenario: Perfil por defecto
- **CUANDO** el usuario corre `ia_dev setup`, no elige perfil y las carpetas elegidas no tienen ninguno instalado
- **ENTONCES** se usa `personal`, que instala el método y las preferencias de Diego en un solo archivo de reglas

#### Scenario: Perfil base
- **CUANDO** el usuario corre `ia_dev setup --perfil base --agente codex`
- **ENTONCES** el plan incluye solo las partes declaradas en `perfiles/base.json`
- **Y** las reglas instaladas son `global/METODO.md`, sin `global/CLAUDE.md` (las preferencias personales)

#### Scenario: Perfil inexistente
- **CUANDO** el usuario corre `ia_dev setup --perfil equipo`
- **ENTONCES** el comando termina con un error que lista los perfiles disponibles y no escribe nada

#### Scenario: Cambio de perfil
- **CUANDO** un agente tiene instalado `personal` y el usuario instala `base` en él
- **ENTONCES** el plan lista como «remove» lo que estaba en `personal` y no está en `base`, con las reglas del manifiesto

#### Scenario: Perfil mal formado
- **CUANDO** un perfil nombra una skill o un archivo de reglas que no existe en el paquete
- **ENTONCES** el test del paquete falla (se detecta antes de publicar, no al instalar)

### Requirement: Perfil del agente
Para cada agente, `ia_dev setup` DEBE (MUST) instalar en el directorio de configuración que el propio agente usa: el que indica su variable de entorno cuando está definida y no vacía, o el directorio por defecto si no. El plan DEBE (MUST) mostrar qué directorio usó y por qué.

#### Scenario: Directorio por defecto
- **CUANDO** `CODEX_HOME` no está definida y se instala en Codex
- **ENTONCES** el plan muestra `~/.codex` («por defecto»)

#### Scenario: Directorio alternativo
- **CUANDO** `CODEX_HOME=~/.codex-cliente` y se instala en Codex
- **ENTONCES** el plan muestra `~/.codex-cliente` («por CODEX_HOME») y no toca `~/.codex`

#### Scenario: Variable vacía
- **CUANDO** `CLAUDE_CONFIG_DIR` está definida pero vacía
- **ENTONCES** se trata como no definida y se usa `~/.claude`

#### Scenario: Agente sin directorio alternativo
- **CUANDO** el agente no tiene una variable para cambiar su directorio de configuración
- **ENTONCES** se usa su directorio por defecto y el plan lo indica

### Requirement: Perfil ya instalado
Cuando el usuario no nombra `--perfil`, `ia_dev setup` DEBE (MUST) proponer el perfil que el manifiesto registra para cada carpeta elegida; un agente sin instalación cuenta como `personal`. Si de eso salen perfiles distintos, NO DEBE (MUST NOT) elegir uno por su cuenta.

#### Scenario: Enter conserva el perfil
- **CUANDO** la carpeta elegida tiene `base` y el usuario presiona Enter en la pregunta del perfil
- **ENTONCES** el plan es el de `base`

#### Scenario: Sin preguntas conserva el perfil
- **CUANDO** la carpeta elegida tiene `base` y se corre `ia_dev setup --agente claude-code --yes`
- **ENTONCES** sigue instalado `base`

#### Scenario: Perfiles distintos en terminal
- **CUANDO** las carpetas elegidas registran `personal` y `base`
- **ENTONCES** la pregunta lo dice y no acepta Enter

#### Scenario: Perfiles distintos sin preguntas
- **CUANDO** las carpetas elegidas registran perfiles distintos y se usa `--yes` sin `--perfil`
- **ENTONCES** el comando termina con un error que pide `--perfil` y no escribe nada

#### Scenario: Perfil instalado que el paquete ya no trae
- **CUANDO** la carpeta registra un perfil que el paquete no tiene y se usa `--yes` sin `--perfil`
- **ENTONCES** el comando termina con un error que pide `--perfil` y no escribe nada

#### Scenario: Agente nuevo
- **CUANDO** otra carpeta tiene `base` y se instala por primera vez en Claude Code con `--yes`
- **ENTONCES** Claude Code queda con `personal` y con su hook

#### Scenario: Agente nuevo junto a uno con base
- **CUANDO** se eligen a la vez una carpeta con `base` y un agente sin instalación, con `--yes`
- **ENTONCES** el comando termina con un error que pide `--perfil` y no escribe nada
