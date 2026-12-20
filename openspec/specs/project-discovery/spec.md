# project-discovery Specification

## Purpose
Que antes de construir un proyecto nuevo estén escritos y aprobados qué es, qué no es, cuándo está terminado y cuál es su mayor riesgo.

## Requirements

### Requirement: Preguntas del descubrimiento
El descubrimiento de un proyecto nuevo DEBE (MUST) preguntar qué no es, cómo se ve terminado, un usuario concreto por rol y situación, y el mayor riesgo con su prueba mínima, plazo y resultado que haría abandonar. NO DEBE (MUST NOT) pedir nombres de personas.

#### Scenario: Proyecto nuevo
- **CUANDO** se crea un proyecto con `/nuevo-proyecto`
- **ENTONCES** `docs/00-descubrimiento.md` trae esas preguntas

### Requirement: Aprobación antes del primer change
En un proyecto nuevo, el agente NO DEBE (MUST NOT) proponer el primer change sin que el dueño haya aprobado el descubrimiento en un mensaje propio. La aprobación DEBE (MUST) quedar anotada con fecha en el documento.

#### Scenario: Sin aprobar
- **CUANDO** se pide un change y el descubrimiento no tiene la aprobación anotada
- **ENTONCES** el agente lo dice y pide completarlo o aprobarlo

#### Scenario: Proyecto ya empezado
- **CUANDO** el proyecto ya tiene código o changes de OpenSpec
- **ENTONCES** no se le exige
