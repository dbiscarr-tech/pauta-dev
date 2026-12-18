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

### Requirement: Implementación en modo orquestador
En modo orquestador la sesión DEBE (MUST) coordinar y hablar con Diego, y cada tarea de implementación de `tasks.md` DEBE (MUST) implementarla un subagente con contexto limpio y el modelo implementador barato definido en los valores por defecto. Un subagente que encuentre una decisión que no es suya DEBE (MUST) devolverla a la sesión y detenerse.

#### Scenario: El subagente encuentra una decisión de negocio
- **CUANDO** un subagente descubre que la tarea requiere elegir una regla que ni el requerimiento ni el `design.md` definen
- **ENTONCES** se detiene y devuelve la pregunta a la sesión, que se la presenta a Diego

#### Scenario: Tarea de cierre en modo orquestador
- **CUANDO** toca una tarea de cierre de la «Definición de terminado»
- **ENTONCES** la hace la sesión como lo pide ese punto, sin encargarla al implementador
