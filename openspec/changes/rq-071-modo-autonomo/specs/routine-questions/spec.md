## ADDED Requirements

### Requirement: Solo se pregunta lo que hay que elegir
En cualquier modo, el agente DEBE (MUST) preguntar solo si hay opciones con consecuencias distintas o algo que no se deshace, sin quitar las esperas que el método fija.

#### Scenario: Una sola respuesta razonable
- **CUANDO** la pregunta tiene una sola respuesta razonable y es reversible
- **ENTONCES** el agente lo hace y lo dice

### Requirement: Segunda opinión ante una duda técnica
Ante una duda técnica, el agente DEBE (MUST) pedir opinión a un agente de solo lectura sin su conversación y sin decirle qué opción prefiere. Esa opinión NO DEBE (MUST NOT) reemplazar una aprobación del dueño ni decidir una regla de negocio.

#### Scenario: Discrepa o duda
- **CUANDO** la segunda opinión no coincide
- **ENTONCES** el agente pregunta al dueño

### Requirement: Seguir mientras se espera
Una pregunta pendiente DEBE (MUST) detener solo lo que depende de ella.

#### Scenario: Trabajo independiente
- **CUANDO** queda una tarea que no depende de la respuesta
- **ENTONCES** el agente la hace

### Requirement: Datos configurables no detienen
Ante un dato que se puede cambiar después sin tocar código, el agente NO DEBE (MUST NOT) detenerse: DEBE (MUST) dejarlo configurable con un valor evidentemente de ejemplo, anotarlo como pendiente y hacer que producción no lo acepte en silencio.

#### Scenario: Correo de contacto
- **CUANDO** falta el correo de contacto
- **ENTONCES** queda `contacto@example.com` configurable y anotado

#### Scenario: Secreto
- **CUANDO** falta una clave
- **ENTONCES** la variable queda vacía y anotada

#### Scenario: Monto límite
- **CUANDO** falta un plazo, monto, tasa o quién aprueba
- **ENTONCES** se trata como regla de negocio
