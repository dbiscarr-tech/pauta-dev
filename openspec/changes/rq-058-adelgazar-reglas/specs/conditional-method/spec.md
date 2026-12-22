# Spec Delta

## ADDED Requirements

### Requirement: Tamaño del núcleo
`global/METODO.md` NO DEBE (MUST NOT) superar 15 KiB.

#### Scenario: El núcleo crece
- **CUANDO** un cambio deja `global/METODO.md` sobre 15 360 bytes
- **ENTONCES** `npm run check` falla

## MODIFIED Requirements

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
