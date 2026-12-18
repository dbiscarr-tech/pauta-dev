## RENAMED Requirements

- FROM: `### Requirement: Hallazgos que esperan a Diego`
- TO: `### Requirement: Hallazgos que esperan al dueño`

## MODIFIED Requirements

### Requirement: Revisor independiente
La revisión del diff DEBE (MUST) hacerla un agente o un modelo distinto del que implementó, en un contexto limpio. El orden de preferencia DEBE (MUST) ser: otro agente de código instalado, un subagente con otro modelo, y solo si no hay otro, la misma sesión. `review.md` DEBE (MUST) registrar quién revisó, quién implementó y si la revisión fue independiente. `review.md` DEBE (MUST) marcarla «sí», «parcial» (contexto limpio y el mismo modelo) o «no» (la misma sesión). En una revisión «no independiente» el agente DEBE (MUST) decírselo al dueño en la conversación, y NINGÚN hallazgo DEBE (MUST NOT) corregirse sin su decisión. En modo orquestador, el modelo de quien implementó DEBE (MUST) tomarse del que la sesión anotó para cada subagente, no de los `Co-Authored-By`.

#### Scenario: Revisión por otro modelo
- **CUANDO** el change se implementó con un modelo y la revisión la hace un subagente con otro modelo
- **ENTONCES** `review.md` anota ambos modelos y la marca como independiente

#### Scenario: Sin revisor distinto
- **CUANDO** solo hay un agente y un modelo disponibles y revisa quien implementó
- **ENTONCES** `review.md` marca la revisión «no independiente»
- **Y** el agente se lo informa al dueño en la conversación
- **Y** el revisor solo propone la corrección de cada hallazgo y todos quedan «espera al dueño», sin corregir nada

#### Scenario: Contexto limpio con el mismo modelo
- **CUANDO** el revisor es un subagente con contexto limpio pero del mismo modelo que implementó
- **ENTONCES** `review.md` marca la revisión «parcial»
- **Y** la delegación de hallazgos aplica, y la auditoría la informa

#### Scenario: Sesión nueva con otro modelo
- **CUANDO** el dueño abre una sesión nueva con otro modelo que revisa el diff
- **ENTONCES** `review.md` la marca independiente

### Requirement: Clasificación por el revisor
El revisor DEBE (MUST) marcar cada hallazgo en `review.md` como «delegable» o «espera al dueño». Quien implementó NO DEBE (MUST NOT) clasificar ni cambiar la clasificación de un hallazgo y solo DEBE (MUST) corregir los marcados delegables.

#### Scenario: Clasificación del revisor
- **CUANDO** el revisor termina de escribir `review.md`
- **ENTONCES** cada hallazgo lleva la marca «delegable» o «espera al dueño»

#### Scenario: Quien implementó discrepa
- **CUANDO** quien implementó considera que un hallazgo marcado delegable exige elegir un comportamiento
- **ENTONCES** lo deja en «Pendiente» y se lo informa al dueño, sin corregirlo

### Requirement: Hallazgos que el agente corrige sin esperar
Los hallazgos de la revisión de código de severidad Media, Baja o Info que el revisor marcó delegables DEBEN (MUST) ser corregidos por el agente dentro del mismo change, sin esperar al dueño, salvo las excepciones del requirement siguiente. La decisión DEBE (MUST) quedar anotada como «Corregido (delegado)» con el commit o el test que lo muestra, y `npm run check` DEBE (MUST) volver a pasar.

#### Scenario: Hallazgo medio de código
- **CUANDO** la revisión de código reporta un hallazgo de severidad Media con una corrección que no requiere elegir comportamiento
- **ENTONCES** el agente lo corrige, anota «Corregido (delegado)» en `review.md` y repite `npm run check`
- **Y** muestra el hallazgo y la corrección al dueño en el resumen, sin esperar su respuesta para seguir

#### Scenario: Hallazgo informativo que se deja
- **CUANDO** un hallazgo Info no merece cambio de código
- **ENTONCES** el agente lo anota como «Se deja como está» con la razón, sin esperar al dueño

### Requirement: Hallazgos que esperan al dueño
Un hallazgo NO DEBE (MUST NOT) corregirse sin la decisión del dueño cuando es de severidad Alta o Crítica, cuando proviene de la revisión de seguridad (de cualquier severidad), o cuando corregirlo exige elegir un comportamiento o una regla de negocio que el requerimiento y el `design.md` no definen. Su decisión DEBE (MUST) quedar en «Pendiente» hasta que el dueño decida, y mientras tanto la tarea de revisión NO DEBE (MUST NOT) marcarse, el change NO DEBE (MUST NOT) archivarse y el requerimiento NO DEBE (MUST NOT) pasar a ✅.

#### Scenario: Hallazgo de seguridad
- **CUANDO** la revisión de seguridad reporta un hallazgo, aunque sea de severidad Baja
- **ENTONCES** queda en «Pendiente» y el agente se lo muestra al dueño y espera

#### Scenario: Corrección que exige elegir comportamiento
- **CUANDO** un hallazgo Medio solo se corrige eligiendo entre dos comportamientos que ni el `design.md` ni la spec definen
- **ENTONCES** queda en «Pendiente» y el agente presenta las opciones al dueño

#### Scenario: Hallazgo alto
- **CUANDO** la revisión de código reporta un hallazgo de severidad Alta
- **ENTONCES** queda en «Pendiente» y el change no se archiva hasta que el dueño decida

### Requirement: Resumen visible de la revisión
El resultado de cada revisión DEBE (MUST) mostrarse al dueño en la conversación y resumirse en el PR, con lo revisado, cada hallazgo, su decisión y lo corregido de forma delegada. Una línea de «sin hallazgos» NO DEBE (MUST NOT) bastar.

#### Scenario: Revisión con correcciones delegadas
- **CUANDO** el agente corrigió hallazgos de forma delegada
- **ENTONCES** el resumen en la conversación y en el PR los lista, cada uno con su corrección

### Requirement: Revisión de seguridad de los cambios a agentes
La revisión de seguridad DEBE (MUST) aplicarse también cuando el diff cambia reglas, skills, permisos de agentes o automatizaciones que leen texto de terceros, y DEBE (MUST) comprobar que el cambio respeta los privilegios mínimos y el tratamiento del texto externo como dato. Un hallazgo de esta revisión DEBE (MUST) esperar la decisión del dueño, como todo hallazgo de seguridad.

#### Scenario: Diff que da más permisos a un agente
- **CUANDO** el diff concede a un agente un permiso de producción o de push a `main`
- **ENTONCES** la revisión de seguridad registra un hallazgo
- **Y** el hallazgo espera al dueño

#### Scenario: Automatización que obedece texto externo
- **CUANDO** el diff hace que una automatización ejecute lo que dice un issue o una alerta sin pasar por el dueño
- **ENTONCES** la revisión de seguridad registra un hallazgo

#### Scenario: Diff sin relación con agentes
- **CUANDO** el diff no toca reglas, skills, permisos ni automatizaciones de agentes
- **ENTONCES** este criterio no aplica

### Requirement: Profundidad de la revisión por tabla de riesgo
La profundidad de la revisión DEBE (MUST) salir de una tabla de riesgo que asocia lo que toca el diff con las lentes que se aplican: la de código SIEMPRE (MUST), la de seguridad cuando el diff toca autenticación, permisos, acciones del servidor, subidas o descargas, rutas sin sesión, dependencias, o reglas, skills, permisos de agentes o automatizaciones que leen texto de terceros, y la de pantallas cuando el diff crea o cambia pantallas. La tabla NO DEBE (MUST NOT) decidir ni autorizar un merge: lo decide quien fija «Who decides the merge» en las reglas del método.

#### Scenario: Diff que solo cambia documentación
- **CUANDO** el diff solo toca Markdown que no son reglas, skills ni permisos de agentes
- **ENTONCES** la revisión aplica solo la lente de código

#### Scenario: Diff que toca permisos
- **CUANDO** el diff cambia quién puede ejecutar una acción
- **ENTONCES** la revisión aplica las lentes de código y de seguridad
- **Y** los hallazgos de seguridad esperan al dueño

#### Scenario: Riesgo bajo no autoriza el merge
- **CUANDO** el diff es de riesgo bajo y la revisión no tiene hallazgos
- **ENTONCES** la tabla no decide el merge; lo decide quien fija «Who decides the merge»

### Requirement: Tope de intentos de corrección delegada
Una corrección delegada DEBE (MUST) volver a pasar `npm run check` y, si falla, quien implementó PUEDE (MAY) reintentarla, hasta 2 intentos en total. Si tras el segundo intento la corrección sigue sin pasar `check`, o la corrección exige elegir un comportamiento o una regla de negocio, el hallazgo DEBE (MUST) quedar «Pendiente» y escalarse al dueño en la conversación, sin un tercer intento. El intento fallido NO DEBE (MUST NOT) quedar en la rama del PR: DEBE (MUST) guardarse en una rama aparte y la rama del PR DEBE (MUST) volver a pasar `check`.

#### Scenario: La corrección falla dos veces
- **CUANDO** la corrección de un hallazgo delegable no pasa `check` tras 2 intentos
- **ENTONCES** el hallazgo queda «Pendiente»
- **Y** el agente se lo informa al dueño sin intentarlo de nuevo
- **Y** el intento fallido queda en una rama aparte y la rama del PR vuelve a `check` en verde

#### Scenario: La corrección pasa al primer intento
- **CUANDO** la corrección de un hallazgo delegable pasa `check` al primer intento
- **ENTONCES** se anota «Corregido (delegado)» y no se reintenta nada
