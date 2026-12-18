# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Modo orquestador opcional`
- TO: `### Requirement: Modo orquestador por defecto`

## MODIFIED Requirements

### Requirement: Modo orquestador por defecto
En un change de código con 3 o más tareas, la sesión DEBE (MUST) aplicarlo en modo orquestador salvo que avise a Diego y justifique no hacerlo. En modo orquestador la sesión DEBE (MUST) coordinar y hablar con Diego, y cada tarea de `tasks.md` DEBE (MUST) implementarla un subagente con contexto limpio. La sesión DEBE (MUST) verificar cada tarea con `npm run check` y la lectura del diff antes de marcarla, y NO DEBE (MUST NOT) aceptar el «listo» del subagente sin esa verificación. Un subagente que encuentre una decisión que no es suya DEBE (MUST) devolverla a la sesión y detenerse. Antes de limpiar el contexto entre tareas, la sesión DEBE (MUST) dejar escrita en el `design.md` o en la evidencia de la tarea toda decisión que Diego haya dado en la conversación.

#### Scenario: Tarea implementada por un subagente
- **CUANDO** la sesión lanza un subagente para una tarea y este devuelve su diff y evidencia
- **ENTONCES** la sesión corre `npm run check` y lee el diff
- **Y** solo entonces marca la tarea en `tasks.md` con su evidencia y la commitea

#### Scenario: El subagente encuentra una decisión de negocio
- **CUANDO** un subagente descubre que la tarea requiere elegir una regla que ni el requerimiento ni el `design.md` definen
- **ENTONCES** se detiene y devuelve la pregunta a la sesión, que se la presenta a Diego

#### Scenario: Change de código con varias tareas
- **CUANDO** el change es de código y tiene 3 o más tareas
- **ENTONCES** la sesión lo aplica en modo orquestador
- **Y** si decide no hacerlo, se lo avisa a Diego con su razón

#### Scenario: Cambio chico
- **CUANDO** el change es de Markdown o tiene menos de 3 tareas
- **ENTONCES** la sesión puede aplicarlo sin subagentes

#### Scenario: Decisión dada en la conversación antes de limpiar el contexto
- **CUANDO** Diego decide una regla en la conversación durante una tarea y se va a limpiar el contexto
- **ENTONCES** la decisión queda escrita en el `design.md` o en la evidencia de la tarea antes de limpiar
