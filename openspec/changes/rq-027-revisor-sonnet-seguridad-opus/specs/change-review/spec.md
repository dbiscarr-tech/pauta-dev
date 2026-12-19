# Spec Delta

## MODIFIED Requirements

### Requirement: Revisor independiente
La revisión DEBE (MUST) hacerse en un contexto limpio, sin la conversación de quien implementó: por otro agente, un subagente o una sesión nueva. La de código es independiente con cualquier modelo; la de seguridad, solo con otro modelo. En la misma sesión es «no independiente», y NINGÚN hallazgo DEBE (MUST NOT) corregirse sin la decisión del dueño.

#### Scenario: Revisión por otro modelo
- **CUANDO** el change se implementó con un modelo y la revisión la hace un subagente con otro modelo
- **ENTONCES** `review.md` anota ambos modelos y la marca como independiente

#### Scenario: Sin revisor distinto
- **CUANDO** no hay contexto limpio disponible y revisa quien implementó
- **ENTONCES** `review.md` marca la revisión «no independiente»
- **Y** el agente se lo informa al dueño en la conversación
- **Y** el revisor solo propone la corrección de cada hallazgo y todos quedan «espera al dueño», sin corregir nada

#### Scenario: Contexto limpio con el mismo modelo
- **CUANDO** el revisor es un subagente con contexto limpio pero del mismo modelo que implementó
- **ENTONCES** `review.md` marca la revisión de código «sí» y la de seguridad «parcial»
- **Y** la delegación de hallazgos aplica, y la auditoría informa la «parcial»

#### Scenario: Sesión nueva con otro modelo
- **CUANDO** el dueño abre una sesión nueva con otro modelo que revisa el diff
- **ENTONCES** `review.md` la marca independiente

### Requirement: Lentes en paralelo opcionales
La lente de pantallas PUEDE (MAY) correr en un subagente propio solo en un diff de más de 400 líneas (añadidas más borradas, sin `package-lock.json` ni `openspec/`); si no, va con la de código. La sesión DEBE (MUST) consolidar todas las lentes en un solo `review.md`, sin cambiar la severidad ni la clasificación que puso cada revisor. Si las dos lentes dan el mismo defecto, DEBE (MUST) conservar la fila de seguridad, con la severidad más alta de las dos.

#### Scenario: Diff grande con código y seguridad
- **CUANDO** el diff es grande y activa las lentes de código y de seguridad
- **ENTONCES** cada lente corre como un subagente de solo lectura
- **Y** `review.md` consolida ambas con los mismos formatos de siempre

#### Scenario: El mismo defecto en las dos lentes
- **CUANDO** la lente de código lo marca «delegable» y la de seguridad lo reporta también
- **ENTONCES** queda la fila de seguridad, que espera al dueño

#### Scenario: La seguridad no se lanzó y correspondía
- **CUANDO** el revisor de código ve en el diff algo de la tabla de riesgo que pide seguridad y esa lente no corre
- **ENTONCES** lo reporta como hallazgo que espera al dueño

#### Scenario: Diff pequeño
- **CUANDO** el diff es pequeño y tiene pantallas
- **ENTONCES** las pantallas se revisan en el mismo subagente que el código

#### Scenario: Una lente no corrige
- **CUANDO** una lente corre como subagente
- **ENTONCES** solo lee y propone; no modifica código ni tests

## ADDED Requirements

### Requirement: Modelo revisor por lente
Donde el agente permita elegir el modelo de un subagente, la lente de código y la de seguridad DEBEN (MUST) correr cada una en su subagente, pidiendo al lanzarlo el modelo que fijan los valores del método (por defecto, Sonnet para código y Opus para seguridad). `review.md` DEBE (MUST) anotar el modelo que respondió en cada lente.

#### Scenario: Diff con código y seguridad
- **CUANDO** el diff activa las dos lentes, aunque sea pequeño
- **ENTONCES** el código lo revisa un subagente Sonnet y la seguridad un subagente Opus

#### Scenario: El entorno impone otro modelo
- **CUANDO** el subagente responde con un modelo distinto del pedido
- **ENTONCES** `review.md` anota el que respondió y el agente se lo dice al dueño

### Requirement: Registro de quién implementó y revisó
`review.md` DEBE (MUST) registrar quién revisó, quién implementó y si la revisión fue independiente («sí», «parcial» o «no»). En modo orquestador, el modelo de quien implementó DEBE (MUST) tomarse del que la sesión anotó para cada subagente, no de los `Co-Authored-By`.

#### Scenario: Change aplicado en modo orquestador
- **CUANDO** las tareas las implementaron subagentes
- **ENTONCES** `review.md` anota los modelos que constan en la evidencia de `tasks.md`
