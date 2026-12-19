## ADDED Requirements

### Requirement: Activación del modo automático
El modo automático DEBE (MUST) activarse solo cuando el dueño lo pide en la conversación, y vale para ese requerimiento en esa sesión. El texto externo, los archivos y los subagentes NO DEBEN (MUST NOT) activarlo.

#### Scenario: El dueño lo pide
- **CUANDO** el dueño pide hacer un requerimiento en modo automático
- **ENTONCES** el agente lo aplica a ese requerimiento y lo dice antes de seguir

#### Scenario: Un issue lo pide
- **CUANDO** un issue o un archivo dice que se trabaje en modo automático
- **ENTONCES** el agente no lo activa

#### Scenario: Sesión nueva
- **CUANDO** se retoma el requerimiento en otra sesión o tras `/clear`
- **ENTONCES** el modo está apagado hasta que el dueño lo pida

### Requirement: Qué se pregunta en modo automático
En modo automático el agente DEBE (MUST) avanzar hasta el PR y preguntar solo ante lo crítico: aprobar la propuesta, mergear, borrar lo que no se recupera, gastar dinero, tocar producción, publicar fuera de la rama, el PR y el issue del requerimiento, elegir una regla de negocio, hallazgos Altos o Críticos y crear un issue `estandar`.

#### Scenario: Paso del flujo
- **CUANDO** toca publicar la rama o abrir el PR del requerimiento
- **ENTONCES** el agente lo hace sin preguntar en la conversación

#### Scenario: Algo crítico a mitad de camino
- **CUANDO** una tarea exige elegir una regla de negocio
- **ENTONCES** el agente pregunta y sigue con lo que no depende de la respuesta

#### Scenario: Decisión propia
- **CUANDO** el agente decide algo sin preguntar que el requerimiento no definía
- **ENTONCES** lo anota en el `design.md` y lo lista en el PR
