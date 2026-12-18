## REMOVED Requirements

### Requirement: Delegación a subagentes
**Reason**: el requirement mezclaba varias reglas en más de 1000 caracteres (RQ-022).
**Migration**: las reglas y los escenarios pasan, sin cambiar de sentido, a «Encargo a subagentes» y a los requirements nuevos de esta spec.

### Requirement: Uso del modo orquestador
**Reason**: el requirement mezclaba varias reglas en más de 1000 caracteres (RQ-022).
**Migration**: las reglas y los escenarios pasan, sin cambiar de sentido, a «Cuándo usar el modo orquestador» y a los requirements nuevos de esta spec.

## ADDED Requirements

### Requirement: Encargo a subagentes
Cada encargo a un subagente DEBE (MUST) indicar sus herramientas según el rol, cómo se sabe que terminó y su plazo.

#### Scenario: Encargo de investigación
- **CUANDO** la sesión delega una investigación
- **ENTONCES** el encargo pide solo lectura e indica el término esperado y el plazo

### Requirement: Roles de los subagentes
Quien investiga o analiza DEBE (MUST) limitarse a leer, con un tipo de agente de solo lectura donde exista, salvo el informe que escribe su skill y el árbol temporal de `/auditar-normas`; escribir documentación cuenta como implementar. Quien revisa NO DEBE (MUST NOT) escribir fuera de `review.md`; sin OpenSpec devuelve el texto y la sesión lo pone en el PR. Quien implementa NO DEBE (MUST NOT) commitear, publicar ni usar credenciales de producción.

#### Scenario: Revisión sin OpenSpec
- **CUANDO** un subagente revisa un diff de un proyecto sin OpenSpec
- **ENTONCES** devuelve el texto y la sesión lo pone en el PR, sin que el subagente escriba archivos

### Requirement: Avisos y plazo de los subagentes
La sesión DEBE (MUST) avisar a Diego el inicio, un bloqueo y el término de un subagente, con un avance breve de unas 100 palabras. El avance breve vale para esos avisos y el cierre de tarea; NO DEBE (MUST NOT) acortar los informes, las revisiones ni las decisiones que esperan a Diego. Pasado el plazo, la sesión DEBE (MUST) revisar el encargo y decidir esperar, redirigir o detener.

#### Scenario: Plazo vencido
- **CUANDO** un subagente supera su plazo
- **ENTONCES** la sesión lo revisa, lo informa y decide esperar, redirigir o detener

#### Scenario: Informe de una revisión
- **CUANDO** la sesión presenta el resultado de una revisión
- **ENTONCES** lo muestra completo, sin el límite del avance breve

### Requirement: Integración y paralelismo de los subagentes
La sesión DEBE (MUST) integrar, verificar y commitear de a una tarea. Varios subagentes solo PUEDEN implementar en paralelo en tareas que no dependen entre sí, con archivos distintos y un árbol de trabajo cada uno. Un subagente NO DEBE (MUST NOT) lanzar otros, salvo la revisión por lentes de `/revisar-cambio`.

#### Scenario: Tareas que comparten archivos
- **CUANDO** dos tareas de implementación tocan el mismo archivo
- **ENTONCES** no se implementan en paralelo

### Requirement: Cuándo usar el modo orquestador
La sesión DEBE (MUST) aplicar un change ella misma, tarea por tarea. DEBE (MUST) usar el modo orquestador solo cuando el change de código tiene 8 o más tareas, cuando estima que aplicarlo pasará de ~150K de contexto o cuando Diego lo pide. La sesión DEBE (MUST) decir qué modo usa antes de empezar.

#### Scenario: Change que cabe en una sesión
- **CUANDO** el change tiene menos de 8 tareas, no se estima que pase de ~150K y Diego no pide orquestar
- **ENTONCES** la sesión lo aplica sin subagentes

#### Scenario: Change grande
- **CUANDO** el change de código tiene 8 o más tareas o se estima que pasará de ~150K
- **ENTONCES** la sesión lo aplica en modo orquestador

### Requirement: Implementación en modo orquestador
En modo orquestador la sesión DEBE (MUST) coordinar y hablar con Diego, y cada tarea de `tasks.md` DEBE (MUST) implementarla un subagente con contexto limpio y el modelo implementador barato definido en los valores por defecto. Un subagente que encuentre una decisión que no es suya DEBE (MUST) devolverla a la sesión y detenerse.

#### Scenario: El subagente encuentra una decisión de negocio
- **CUANDO** un subagente descubre que la tarea requiere elegir una regla que ni el requerimiento ni el `design.md` definen
- **ENTONCES** se detiene y devuelve la pregunta a la sesión, que se la presenta a Diego

### Requirement: Subida de modelo en modo orquestador
Si una tarea sigue fallando tras una corrección, la sesión DEBE (MUST) pasarla al modelo por defecto. Cuando 2 tareas de un change hayan subido así, la sesión DEBE (MUST) encargar las restantes directamente al modelo por defecto y avisar a Diego.

#### Scenario: El implementador barato no lo logra
- **CUANDO** la tarea sigue fallando después de una corrección
- **ENTONCES** la sesión la encarga al modelo por defecto

#### Scenario: El implementador barato falla en dos tareas
- **CUANDO** 2 tareas de un change ya subieron al modelo por defecto
- **ENTONCES** la sesión encarga las restantes directamente a ese modelo
- **Y** se lo avisa a Diego

### Requirement: Verificación de las tareas en modo orquestador
La sesión DEBE (MUST) verificar cada tarea con `npm run check` y la lectura del diff antes de marcarla, y NO DEBE (MUST NOT) aceptar el «listo» del subagente sin esa verificación. Antes de limpiar el contexto entre tareas, la sesión DEBE (MUST) dejar escrita en el `design.md` o en la evidencia de la tarea toda decisión que Diego haya dado en la conversación.

#### Scenario: Tarea implementada por un subagente
- **CUANDO** la sesión lanza un subagente para una tarea y este devuelve su diff y evidencia
- **ENTONCES** la sesión corre `npm run check` y lee el diff
- **Y** solo entonces marca la tarea en `tasks.md` con su evidencia y la commitea

#### Scenario: Decisión dada en la conversación antes de limpiar el contexto
- **CUANDO** Diego decide una regla en la conversación durante una tarea y se va a limpiar el contexto
- **ENTONCES** la decisión queda escrita en el `design.md` o en la evidencia de la tarea antes de limpiar
