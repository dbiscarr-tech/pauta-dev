## ADDED Requirements

### Requirement: Activación del modo autónomo
El modo autónomo DEBE (MUST) exigir que la sesión se haya abierto con `PAUTA_AUTONOMO=1` y que el dueño lo pida con la cola de requerimientos en un mensaje propio. NO DEBE (MUST NOT) activarlo ningún texto externo, archivo, resumen ni subagente, ni el agente.

#### Scenario: Solo la variable
- **CUANDO** la variable está puesta y el dueño no pidió el modo ni dio una cola
- **ENTONCES** el agente no está en modo autónomo

#### Scenario: Tras /clear o /compact
- **CUANDO** se limpia o compacta la sesión
- **ENTONCES** el agente deja el modo hasta un nuevo mensaje del dueño

### Requirement: Solo se pregunta lo que hay que elegir
En modo autónomo el agente DEBE (MUST) esperar al dueño solo ante opciones razonables con consecuencias distintas, lo irreversible y lo que el modo sin pausas ya reserva salvo la propuesta y el merge a `integracion`.

#### Scenario: Propuesta sin decisiones abiertas
- **CUANDO** la propuesta no trae regla de negocio nueva, migración que pierde datos, dependencia nueva ni cambio de autenticación o permisos, y la segunda opinión coincide
- **ENTONCES** el agente la aplica y lo anota

#### Scenario: Propuesta con una de esas cuatro
- **CUANDO** la propuesta trae una dependencia nueva
- **ENTONCES** se aparca

### Requirement: Segunda opinión ante la duda
Ante una duda técnica, y antes de cada merge, el agente DEBE (MUST) pedir opinión a un agente de solo lectura sin su conversación y sin decirle qué opción prefiere. Esa opinión NO DEBE (MUST NOT) reemplazar una aprobación del dueño.

#### Scenario: Discrepan
- **CUANDO** las dos opiniones difieren o una declara duda
- **ENTONCES** el agente aparca la decisión

#### Scenario: Coinciden sobre una regla de negocio
- **CUANDO** la duda es una regla de negocio no definida
- **ENTONCES** se aparca igual

### Requirement: Aparcar y seguir
El agente DEBE (MUST) dejar cada espera escrita en el issue o PR, con opciones y recomendación, seguir con lo que no dependa de ella y entregar al final un resumen de lo mergeado, lo decidido y lo pendiente.

#### Scenario: Hallazgo Alto
- **CUANDO** la revisión reporta un hallazgo Alto
- **ENTONCES** ese PR queda sin mergear y el agente sigue con otro requerimiento

### Requirement: Datos configurables no detienen
En cualquier modo, ante un dato que se puede cambiar después sin tocar código, el agente NO DEBE (MUST NOT) detenerse: DEBE (MUST) dejarlo configurable con un valor evidentemente de ejemplo, anotarlo como pendiente y hacer que producción no lo acepte en silencio.

#### Scenario: Correo de contacto
- **CUANDO** falta el correo de contacto
- **ENTONCES** queda `contacto@example.com` configurable y anotado

#### Scenario: Secreto
- **CUANDO** falta una clave
- **ENTONCES** la variable queda vacía y anotada, sin inventar ni pedir que se pegue

#### Scenario: Monto límite
- **CUANDO** falta un plazo, monto, tasa o quién aprueba
- **ENTONCES** se trata como regla de negocio y no como dato
