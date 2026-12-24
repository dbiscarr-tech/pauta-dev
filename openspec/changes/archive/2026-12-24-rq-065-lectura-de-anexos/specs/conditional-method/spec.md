## ADDED Requirements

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
