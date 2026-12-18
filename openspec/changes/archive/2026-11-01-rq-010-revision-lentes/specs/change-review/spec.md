## ADDED Requirements

### Requirement: Profundidad de la revisión por tabla de riesgo
La profundidad de la revisión DEBE (MUST) salir de una tabla de riesgo que asocia lo que toca el diff con las lentes que se aplican: la de código SIEMPRE (MUST), la de seguridad cuando el diff toca autenticación, permisos, acciones del servidor, subidas o descargas, rutas sin sesión, dependencias, o reglas, skills, permisos de agentes o automatizaciones que leen texto de terceros, y la de pantallas cuando el diff crea o cambia pantallas. La tabla NO DEBE (MUST NOT) decidir ni autorizar un merge: el merge sigue siendo de Diego.

#### Scenario: Diff que solo cambia documentación
- **CUANDO** el diff solo toca Markdown que no son reglas, skills ni permisos de agentes
- **ENTONCES** la revisión aplica solo la lente de código

#### Scenario: Diff que toca permisos
- **CUANDO** el diff cambia quién puede ejecutar una acción
- **ENTONCES** la revisión aplica las lentes de código y de seguridad
- **Y** los hallazgos de seguridad esperan a Diego

#### Scenario: Riesgo bajo no autoriza el merge
- **CUANDO** el diff es de riesgo bajo y la revisión no tiene hallazgos
- **ENTONCES** el merge sigue siendo decisión de Diego

### Requirement: Lentes en paralelo opcionales
Cuando el diff activa dos o más lentes y es grande (más de 400 líneas, contadas como añadidas más borradas según `git diff --numstat`, sin `package-lock.json` ni `openspec/`), el revisor PUEDE (MAY) correrlas como subagentes de solo lectura con contexto limpio y DEBE (MUST) consolidar sus resultados en un solo `review.md`, con la misma numeración y clasificación de hallazgos. Cada lente DEBE (MUST) cumplir la regla del revisor independiente. En un diff pequeño o de una sola lente, el revisor NO DEBE (MUST NOT) separar las lentes en subagentes.

#### Scenario: Diff grande con código y seguridad
- **CUANDO** el diff es grande y activa las lentes de código y de seguridad
- **ENTONCES** el revisor puede correr cada lente como un subagente de solo lectura
- **Y** `review.md` consolida ambas con los mismos formatos de siempre

#### Scenario: Diff pequeño
- **CUANDO** el diff es pequeño o activa una sola lente
- **ENTONCES** el revisor lo revisa en una sola pasada, sin subagentes por lente

#### Scenario: Una lente no corrige
- **CUANDO** una lente corre como subagente
- **ENTONCES** solo lee y propone; no modifica código ni tests

### Requirement: Tope de intentos de corrección delegada
Una corrección delegada DEBE (MUST) volver a pasar `npm run check` y, si falla, quien implementó PUEDE (MAY) reintentarla, hasta 2 intentos en total. Si tras el segundo intento la corrección sigue sin pasar `check`, o la corrección exige elegir un comportamiento o una regla de negocio, el hallazgo DEBE (MUST) quedar «Pendiente» y escalarse a Diego en la conversación, sin un tercer intento. El intento fallido NO DEBE (MUST NOT) quedar en la rama del PR: DEBE (MUST) guardarse en una rama aparte y la rama del PR DEBE (MUST) volver a pasar `check`.

#### Scenario: La corrección falla dos veces
- **CUANDO** la corrección de un hallazgo delegable no pasa `check` tras 2 intentos
- **ENTONCES** el hallazgo queda «Pendiente»
- **Y** el agente se lo informa a Diego sin intentarlo de nuevo
- **Y** el intento fallido queda en una rama aparte y la rama del PR vuelve a `check` en verde

#### Scenario: La corrección pasa al primer intento
- **CUANDO** la corrección de un hallazgo delegable pasa `check` al primer intento
- **ENTONCES** se anota «Corregido (delegado)» y no se reintenta nada
