# low-interaction Specification

## Purpose
Reduce las confirmaciones evitables al dueño: el agente no encadena acciones que el hook de permisos trata aparte y avisa cuando una sesión se alarga.

## Requirements

### Requirement: Una acción por comando
El agente DEBE (MUST) ejecutar cada `git commit`, cada `git push` y cada `gh` que escribe en su propio comando, y NO DEBE (MUST NOT) encadenarlos con otras acciones ni esconderlos en un script o heredoc.

#### Scenario: Commit y push
- **CUANDO** el agente termina una tarea y debe commitear y publicar la rama
- **ENTONCES** ejecuta `git commit` en un comando y `git push -u origin <rama>` en otro, este último como línea literal sola

#### Scenario: Acción de GitHub
- **CUANDO** el agente crea un issue, abre un PR o mueve una tarjeta del tablero
- **ENTONCES** cada `gh` va en su propio comando, y el cuerpo largo va en un archivo con `--body-file`

#### Scenario: Cuerpo visible antes de publicar
- **CUANDO** el agente publica un cuerpo con `gh … --body-file <archivo>`
- **ENTONCES** antes del comando muestra al dueño ese cuerpo, o un resumen, en la conversación
- **Y** lo hace porque la confirmación del hook solo muestra la ruta del archivo

#### Scenario: Preparar y luego publicar
- **CUANDO** hay que editar archivos, validar y publicar
- **ENTONCES** las ediciones y las validaciones van en comandos aparte del `git push` y del `gh`

#### Scenario: Dos acciones que no dependen una de otra
- **CUANDO** el agente tiene un push y otro `gh` que escribe, sin relación entre sí
- **ENTONCES** los ejecuta como dos llamadas separadas, no como una línea con `;` o `&&`

#### Scenario: No cambia lo que el hook permite
- **CUANDO** el agente ejecuta un push o un `gh` que escribe
- **ENTONCES** el hook sigue pidiendo confirmación a lo que ya pedía, y esta regla no lo evita

### Requirement: Aviso de sesión larga
Al cerrar una tarea, el agente DEBE (MUST) avisar al dueño cuando la sesión lleva unas 100 llamadas a herramientas desde el último `/clear`, y proponer `/clear` o `/compact`.

#### Scenario: Sesión larga
- **CUANDO** el agente cierra una tarea y la sesión pasó de unas 100 llamadas a herramientas desde el último `/clear`
- **ENTONCES** dice que la sesión es larga, que cada respuesta relee todo el historial y propone `/clear` o `/compact`
- **Y** deja el estado en `tasks.md` antes del aviso, para que no se pierda

#### Scenario: Sesión corta
- **CUANDO** la sesión lleva menos de unas 100 llamadas
- **ENTONCES** el agente no avisa

#### Scenario: El agente no limpia solo
- **CUANDO** el agente avisa
- **ENTONCES** no ejecuta `/clear` ni `/compact`: los decide el dueño
