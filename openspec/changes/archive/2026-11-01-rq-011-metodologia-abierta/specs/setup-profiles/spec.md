## MODIFIED Requirements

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
