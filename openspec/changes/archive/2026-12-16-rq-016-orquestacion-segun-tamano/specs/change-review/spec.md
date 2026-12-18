## REMOVED Requirements

### Requirement: Modo orquestador por defecto
**Reason**: el umbral de 3 tareas cuesta y tarda más sin mejorar el resultado (ver design).
**Migration**: lo reemplaza «Uso del modo orquestador».

## ADDED Requirements

### Requirement: Uso del modo orquestador
La sesión DEBE (MUST) aplicar un change ella misma, tarea por tarea. DEBE (MUST) usar el modo orquestador solo cuando el change de código tiene 8 o más tareas, cuando estima que aplicarlo pasará de ~150K de contexto o cuando Diego lo pide. La sesión DEBE (MUST) decir qué modo usa antes de empezar. En modo orquestador la sesión DEBE (MUST) coordinar y hablar con Diego, y cada tarea de `tasks.md` DEBE (MUST) implementarla un subagente con contexto limpio y el modelo implementador barato definido en los valores por defecto. Si la tarea sigue fallando tras una corrección, la sesión DEBE (MUST) pasarla al modelo por defecto. Cuando 2 tareas de un change hayan subido así, la sesión DEBE (MUST) encargar las restantes directamente al modelo por defecto y avisar a Diego. La sesión DEBE (MUST) verificar cada tarea con `npm run check` y la lectura del diff antes de marcarla, y NO DEBE (MUST NOT) aceptar el «listo» del subagente sin esa verificación. Un subagente que encuentre una decisión que no es suya DEBE (MUST) devolverla a la sesión y detenerse. Antes de limpiar el contexto entre tareas, la sesión DEBE (MUST) dejar escrita en el `design.md` o en la evidencia de la tarea toda decisión que Diego haya dado en la conversación.

#### Scenario: Change que cabe en una sesión
- **CUANDO** el change tiene menos de 8 tareas, no se estima que pase de ~150K y Diego no pide orquestar
- **ENTONCES** la sesión lo aplica sin subagentes

#### Scenario: Change grande
- **CUANDO** el change de código tiene 8 o más tareas o se estima que pasará de ~150K
- **ENTONCES** la sesión lo aplica en modo orquestador

#### Scenario: Tarea implementada por un subagente
- **CUANDO** la sesión lanza un subagente para una tarea y este devuelve su diff y evidencia
- **ENTONCES** la sesión corre `npm run check` y lee el diff
- **Y** solo entonces marca la tarea en `tasks.md` con su evidencia y la commitea

#### Scenario: El implementador barato no lo logra
- **CUANDO** la tarea sigue fallando después de una corrección
- **ENTONCES** la sesión la encarga al modelo por defecto

#### Scenario: El implementador barato falla en dos tareas
- **CUANDO** 2 tareas de un change ya subieron al modelo por defecto
- **ENTONCES** la sesión encarga las restantes directamente a ese modelo
- **Y** se lo avisa a Diego

#### Scenario: El subagente encuentra una decisión de negocio
- **CUANDO** un subagente descubre que la tarea requiere elegir una regla que ni el requerimiento ni el `design.md` definen
- **ENTONCES** se detiene y devuelve la pregunta a la sesión, que se la presenta a Diego

#### Scenario: Decisión dada en la conversación antes de limpiar el contexto
- **CUANDO** Diego decide una regla en la conversación durante una tarea y se va a limpiar el contexto
- **ENTONCES** la decisión queda escrita en el `design.md` o en la evidencia de la tarea antes de limpiar
