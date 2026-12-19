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
Las reglas de los encargos a subagentes, la sección «Security» y el punto 3 de la «Definición de terminado» DEBEN (MUST) seguir en `global/METODO.md`.

#### Scenario: Archivo condicional sin leer
- **CUANDO** un agente encarga trabajo fuera del modo orquestador
- **ENTONCES** las reglas cargadas igual limitan las herramientas por rol y prohíben que un subagente lance otros

### Requirement: Archivo condicional ilegible
Si un archivo condicional no se puede leer, el agente NO DEBE (MUST NOT) omitir puntos de la «Definición de terminado» ni usar el modo orquestador; con un tipo de change declarado DEBE (MUST) avisar al dueño.

#### Scenario: Perfil sin estándares
- **CUANDO** el change declara un tipo y `method-change-types.md` no está instalado
- **ENTONCES** el agente avisa al dueño y no omite ningún punto
