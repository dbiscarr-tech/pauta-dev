## ADDED Requirements

### Requirement: Encargo de implementación autocontenido
Todo encargo de implementación a un subagente DEBE (MUST) entenderse sin la conversación: repositorio, rama y una sola tarea, qué leer antes, qué archivos cambiar, las reglas, textos y firmas exactos, los casos borde, los comandos que la comprueban y qué devolver.

#### Scenario: Encargo al implementador barato
- **CUANDO** la sesión encarga una tarea de implementación
- **ENTONCES** el encargo nombra la tarea, los archivos, las reglas exactas, los casos borde, los comandos de comprobación y qué devolver
