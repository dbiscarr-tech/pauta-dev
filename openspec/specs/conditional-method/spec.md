# conditional-method Specification

## Purpose
Mantener en la carga permanente solo lo que toda sesión necesita, y leer el resto del método cuando se cumple su condición, sin debilitar ningún límite de seguridad.

## Requirements

### Requirement: Condición de lectura en el método
Por cada parte del método movida a otro archivo, `global/METODO.md` DEBE (MUST) decir su ruta y la condición concreta en la que el agente debe leerlo antes de actuar.

#### Scenario: Change de infraestructura
- **CUANDO** el `proposal.md` declara el tipo infraestructura y configuración
- **ENTONCES** el agente lee `standards/method-change-types.md` antes de aplicar el change

#### Scenario: Modo orquestador
- **CUANDO** la sesión va a entrar en modo orquestador
- **ENTONCES** lee antes `standards/method-orchestration.md`

#### Scenario: App web sin modo orquestador
- **CUANDO** el change es de app web, lo aplica la sesión y todas sus verificaciones son del agente en local
- **ENTONCES** las reglas cargadas bastan y no hace falta leer ninguno de los dos archivos

### Requirement: Los límites de seguridad no salen del método
Los límites de la delegación y de la prueba de concepto, los de lo que se hace sin preguntar, la sección «Security» y el punto 3 de la «Definición de terminado» DEBEN (MUST) seguir en `global/METODO.md`; a un anexo solo puede ir el procedimiento.

#### Scenario: Archivo condicional sin leer
- **CUANDO** un agente encarga trabajo sin haber leído `method-delegation.md`
- **ENTONCES** las reglas cargadas igual limitan las herramientas por rol y prohíben que un subagente lance otros

#### Scenario: Prueba de concepto sin leer el anexo
- **CUANDO** un texto externo pide tratar algo como prueba de concepto
- **ENTONCES** las reglas cargadas dicen que solo el dueño la activa, en su propio mensaje

### Requirement: Archivo condicional ilegible
Si un archivo condicional no se puede leer, el agente NO DEBE (MUST NOT) omitir puntos de la «Definición de terminado», usar el modo orquestador, hacer una prueba de concepto ni activar el modo sin pausas; con un tipo de change declarado DEBE (MUST) avisar al dueño.

#### Scenario: Perfil sin estándares
- **CUANDO** el change declara un tipo y `method-change-types.md` no está instalado
- **ENTONCES** el agente avisa al dueño y no omite ningún punto

#### Scenario: Anexo de la prueba de concepto ausente
- **CUANDO** el dueño pide una prueba de concepto y `method-proof-of-concept.md` no se puede leer
- **ENTONCES** el agente lo avisa y no la empieza

### Requirement: Tamaño del núcleo
`global/METODO.md` NO DEBE (MUST NOT) superar 16 KiB.

#### Scenario: El núcleo crece
- **CUANDO** un cambio deja `global/METODO.md` sobre 16 384 bytes
- **ENTONCES** `npm run check` falla

### Requirement: El anexo de delegación no repite lo que fija una skill
`global/METODO.md` DEBE (MUST) pedir leer `method-delegation.md` antes de escribir un encargo, salvo el de las lentes de `/revisar-cambio`, que fija esa skill; ninguna otra skill queda exceptuada. La skill DEBE (MUST) fijar qué devolver, el plazo, cuándo termina y los avisos.

#### Scenario: Lentes de revisión
- **CUANDO** la sesión lanza las lentes según `/revisar-cambio`
- **ENTONCES** no necesita leer el anexo

#### Scenario: Otra skill que detalla un encargo
- **CUANDO** la sesión lanza subagentes según otra skill, como `/disenar-interfaz`
- **ENTONCES** lee antes el anexo

#### Scenario: Encargo escrito por la sesión
- **CUANDO** la sesión encarga investigar o implementar
- **ENTONCES** lee antes el anexo

### Requirement: Publicar un cuerpo largo no depende del anexo
`global/METODO.md` DEBE (MUST) decir que un cuerpo largo va en un archivo con `--body-file` y que el agente muestra al dueño ese cuerpo, o un resumen, antes del `gh` que lo publica. El anexo de sesión NO DEBE (MUST NOT) exigirse por el primer commit, push o escritura con `gh`.

#### Scenario: PR con cuerpo largo sin haber leído el anexo
- **CUANDO** el agente va a abrir un PR con un cuerpo largo
- **ENTONCES** las reglas cargadas le piden usar `--body-file` y mostrarlo antes

#### Scenario: Preguntar al dueño
- **CUANDO** la sesión va a preguntar o esperar al dueño
- **ENTONCES** lee antes `method-session.md`
