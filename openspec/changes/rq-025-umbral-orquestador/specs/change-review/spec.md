## MODIFIED Requirements

### Requirement: Cuándo usar el modo orquestador
La sesión DEBE (MUST) aplicar un change ella misma, tarea por tarea. DEBE (MUST) usar el modo orquestador solo cuando el change de código tiene 8 o más tareas de implementación, cuando estima que aplicarlo pasará de ~150K de contexto o cuando Diego lo pide. La sesión DEBE (MUST) decir qué modo usa antes de empezar.

#### Scenario: Change que cabe en una sesión
- **CUANDO** el change tiene menos de 8 tareas de implementación, no se estima que pase de ~150K y Diego no pide orquestar
- **ENTONCES** la sesión lo aplica sin subagentes

#### Scenario: Change grande
- **CUANDO** el change de código tiene 8 o más tareas de implementación o se estima que pasará de ~150K
- **ENTONCES** la sesión lo aplica en modo orquestador

#### Scenario: Las tareas de cierre no cuentan
- **CUANDO** el `tasks.md` tiene 5 tareas de implementación y 4 de cierre de la «Definición de terminado»
- **ENTONCES** para el umbral son 5 tareas
