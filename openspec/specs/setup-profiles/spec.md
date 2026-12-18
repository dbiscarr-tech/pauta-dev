# setup-profiles Specification

## Purpose
Elegir qué parte de ia_dev se instala (perfil de contenido) y en qué directorio de configuración de cada agente (perfil del agente), para usar el mismo paquete en lo personal y en una versión pública sin preferencias personales.

## Requirements

### Requirement: Perfil de contenido
Cada perfil de contenido DEBE (MUST) declararse en `perfiles/<nombre>.json` con las partes que instala (reglas globales como una lista de archivos, estándares, productos, skills por nombre, comandos y permisos). El paquete DEBE (MUST) traer los perfiles `personal` y `base`. `ia_dev setup` DEBE (MUST) instalar solo lo que declara el perfil elegido. Cuando `reglas` lista más de un archivo, el archivo de reglas instalado DEBE (MUST) ser su concatenación en el orden de la lista.

#### Scenario: Perfil por defecto
- **CUANDO** el usuario corre `ia_dev setup` y no elige perfil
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
