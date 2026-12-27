# installation-doctor Specification

## Purpose
Diagnosticar, sin escribir nada, si lo que `pauta-dev setup` instaló sigue al día, falta, fue editado o quedó desactualizado respecto del paquete.

## Requirements

### Requirement: Diagnóstico de solo lectura
`pauta-dev doctor` DEBE (MUST) comparar, para cada agente con instalación registrada, los archivos del manifiesto con los del disco y con los del paquete, e informar por archivo si está al día, falta («missing»), fue editado («edited») o está desactualizado («outdated»). También DEBE (MUST) informar, por sección (cada agente y la común, esta última una sola vez), los archivos que el paquete instalaría y el manifiesto no lista («new») y los que el manifiesto lista y el paquete ya no instala («removed»); un archivo quitado se informa una sola vez como «removed», sin importar si sigue en disco o falta, y no como «missing», «edited» ni «up to date». NO DEBE (MUST NOT) escribir ni borrar nada, ni crear el manifiesto. Termina con código 0 si todo está al día y con 1 si hay algo que ver.

#### Scenario: Todo al día
- **CUANDO** el usuario corre `pauta-dev doctor` justo después de `pauta-dev setup`
- **ENTONCES** informa que todo está al día y termina con código 0

#### Scenario: Archivo editado
- **CUANDO** el usuario editó un archivo instalado y corre `pauta-dev doctor`
- **ENTONCES** lo lista como «edited», sugiere `pauta-dev setup` para verlo en el plan y no modifica el archivo

#### Scenario: Archivo que falta
- **CUANDO** se borró un archivo registrado en el manifiesto
- **ENTONCES** `doctor` lo lista como «missing» y termina con código 1

#### Scenario: Archivo agregado o quitado por el paquete
- **CUANDO** el paquete agregó un archivo (p. ej. un estándar nuevo) y quitó otro respecto de lo instalado
- **ENTONCES** `doctor` lista el primero como «new» y el segundo como «removed», sugiere `pauta-dev setup --dry-run` y `pauta-dev setup`, termina con código 1 y no modifica nada

#### Scenario: Archivo quitado por el paquete y borrado por el usuario
- **CUANDO** el paquete ya no instala un archivo registrado y el usuario ya lo había borrado
- **ENTONCES** `doctor` lo lista una sola vez como «removed», no como «missing», y no aconseja restaurarlo

#### Scenario: Sin instalación
- **CUANDO** no existe `~/.ia_dev/manifiesto.json`
- **ENTONCES** `doctor` informa que no hay nada instalado, no crea el manifiesto y termina con código 1

### Requirement: Diagnóstico de todas las carpetas
`pauta-dev doctor` DEBE (MUST) revisar todas las instalaciones registradas, cada una contra su propia carpeta y sin depender de las variables de entorno con que se ejecuta, e identificar la carpeta de cada una en el informe. Si la carpeta de una instalación ya no existe, DEBE (MUST) decirlo y explicar cómo quitar su registro, sin quitarlo.

#### Scenario: Dos cuentas
- **CUANDO** hay instalaciones de Claude Code en `~/.claude` y `~/.claude-work` y se corre `doctor` sin `CLAUDE_CONFIG_DIR`
- **ENTONCES** informa las dos, cada una con su carpeta
- **Y** si ambas están al día, termina con código 0

#### Scenario: Carpeta borrada
- **CUANDO** se borró la carpeta de una instalación registrada
- **ENTONCES** `doctor` informa que esa carpeta no existe, explica cómo quitar su registro y termina con código 1 sin escribir nada

### Requirement: Deriva del clon
`pauta-dev doctor` DEBE (MUST) informar por sección el commit de origen registrado y, si la ruta del clon existe y es un repositorio de git, cuántos commits tiene el clon por delante de ese commit; si el commit ya no está en el clon (otra rama, historia reescrita), DEBE (MUST) decir que no puede compararlos. Una deriva por delante DEBE (MUST) contar como algo que ver (código de salida 1) y sugerir `pauta-dev setup --dry-run`. Una sección sin commit registrado NO DEBE (MUST NOT) producir aviso de deriva. `doctor` NO DEBE (MUST NOT) escribir ni acceder a la red.

#### Scenario: Clon por delante
- **CUANDO** el clon tiene 3 commits posteriores al registrado y el contenido instalado no cambió
- **ENTONCES** `doctor` informa «el clon está 3 commits adelante del instalado (<commit>)», sugiere `pauta-dev setup --dry-run` y termina con código 1

#### Scenario: Sin commit registrado
- **CUANDO** la sección viene de npm o de un manifiesto anterior
- **ENTONCES** `doctor` no informa deriva y el código de salida depende solo de los archivos

### Requirement: Aviso de deriva al iniciar sesión en Claude Code
El plugin de permisos de Claude Code DEBE (MUST) incluir un hook `SessionStart` que lea el manifiesto de la carpeta donde está instalado, compare su commit con el `HEAD` del clon y, solo si el clon está por delante, muestre una línea al dueño con el commit instalado, cuántos commits lleva de ventaja y `pauta-dev setup`. DEBE (MUST) callar, sin agregar nada al contexto del modelo, si no hay manifiesto, commit, clon o `git`, si no hay deriva o si falla cualquier cosa; NO DEBE (MUST NOT) bloquear ni retrasar la sesión (plazo corto, nunca `block`), ni usar la red (git corre sin traer objetos de un clon parcial), ni ejecutar nada distinto de `git cat-file -e` y `git rev-list` en la ruta registrada, con el commit exactamente de 12 hexadecimales.

#### Scenario: Reglas desactualizadas
- **CUANDO** el clon tiene commits posteriores al instalado y se inicia una sesión
- **ENTONCES** el dueño ve una línea con la deriva y el comando `pauta-dev setup`

#### Scenario: Todo al día o sin dato
- **CUANDO** el commit coincide, o no hay manifiesto, commit o clon
- **ENTONCES** no se muestra nada y la sesión inicia igual

#### Scenario: Falla del hook
- **CUANDO** `git` no está o el clon se movió
- **ENTONCES** el hook termina en silencio con código 0

### Requirement: Instalación sin permisos a la vista
`pauta-dev doctor` DEBE (MUST) indicar en cada carpeta de un agente con permisos instalables cuyo perfil no los incluye que está sin ellos, sin cambiar por eso el código de salida.

#### Scenario: Carpeta con perfil base
- **CUANDO** Claude Code tiene instalado `base` y todo está al día
- **ENTONCES** `doctor` dice que esa carpeta no tiene permisos por su perfil y termina con código 0

#### Scenario: Carpeta con permisos
- **CUANDO** el perfil instalado incluye permisos
- **ENTONCES** no aparece ese aviso
