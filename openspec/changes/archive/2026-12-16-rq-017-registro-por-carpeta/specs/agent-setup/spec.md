## ADDED Requirements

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

## MODIFIED Requirements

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
