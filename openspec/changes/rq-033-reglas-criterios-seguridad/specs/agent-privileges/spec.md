# Spec Delta

## MODIFIED Requirements

### Requirement: Qué se pregunta en modo automático
En modo automático el agente DEBE (MUST) avanzar hasta el PR y preguntar solo ante lo crítico: aprobar la propuesta, mergear, borrar lo que no se recupera, gastar dinero, tocar producción, publicar fuera de la rama, el PR y el issue del requerimiento, elegir una regla de negocio, una revisión de seguridad sin contexto limpio, hallazgos Altos o Críticos y crear un issue `estandar`.

#### Scenario: Paso del flujo
- **CUANDO** toca publicar la rama o abrir el PR del requerimiento
- **ENTONCES** el agente lo hace sin preguntar en la conversación

#### Scenario: Algo crítico a mitad de camino
- **CUANDO** una tarea exige elegir una regla de negocio
- **ENTONCES** el agente pregunta y sigue con lo que no depende de la respuesta

#### Scenario: Decisión propia
- **CUANDO** el agente decide algo sin preguntar que el requerimiento no definía
- **ENTONCES** lo anota en el `design.md` y lo lista en el PR
