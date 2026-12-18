# Spec Delta

## Purpose
Definir cómo se revisa el diff de un change antes del PR: quién revisa, qué hallazgos corrige el agente sin esperar y cuáles esperan la decisión de Diego, y cómo queda registrado en `review.md`.

## ADDED Requirements

### Requirement: Revisor independiente
La revisión del diff DEBE (MUST) hacerla un agente o un modelo distinto del que implementó, en un contexto limpio. El orden de preferencia DEBE (MUST) ser: otro agente de código instalado, un subagente con otro modelo, y solo si no hay otro, la misma sesión. `review.md` DEBE (MUST) registrar quién revisó, quién implementó y si la revisión fue independiente. `review.md` DEBE (MUST) marcarla «sí», «parcial» (contexto limpio y el mismo modelo) o «no» (la misma sesión). En una revisión «no independiente» el agente DEBE (MUST) decírselo a Diego en la conversación, y NINGÚN hallazgo DEBE (MUST NOT) corregirse sin su decisión. En modo orquestador, el modelo de quien implementó DEBE (MUST) tomarse del que la sesión anotó para cada subagente, no de los `Co-Authored-By`.

#### Scenario: Revisión por otro modelo
- **CUANDO** el change se implementó con un modelo y la revisión la hace un subagente con otro modelo
- **ENTONCES** `review.md` anota ambos modelos y la marca como independiente

#### Scenario: Sin revisor distinto
- **CUANDO** solo hay un agente y un modelo disponibles y revisa quien implementó
- **ENTONCES** `review.md` marca la revisión «no independiente»
- **Y** el agente se lo informa a Diego en la conversación
- **Y** el revisor solo propone la corrección de cada hallazgo y todos quedan «espera a Diego», sin corregir nada

#### Scenario: Contexto limpio con el mismo modelo
- **CUANDO** el revisor es un subagente con contexto limpio pero del mismo modelo que implementó
- **ENTONCES** `review.md` marca la revisión «parcial»
- **Y** la delegación de hallazgos aplica, y la auditoría la informa

#### Scenario: Sesión nueva con otro modelo
- **CUANDO** Diego abre una sesión nueva con otro modelo que revisa el diff
- **ENTONCES** `review.md` la marca independiente

### Requirement: Clasificación por el revisor
El revisor DEBE (MUST) marcar cada hallazgo en `review.md` como «delegable» o «espera a Diego». Quien implementó NO DEBE (MUST NOT) clasificar ni cambiar la clasificación de un hallazgo y solo DEBE (MUST) corregir los marcados delegables.

#### Scenario: Clasificación del revisor
- **CUANDO** el revisor termina de escribir `review.md`
- **ENTONCES** cada hallazgo lleva la marca «delegable» o «espera a Diego»

#### Scenario: Quien implementó discrepa
- **CUANDO** quien implementó considera que un hallazgo marcado delegable exige elegir un comportamiento
- **ENTONCES** lo deja en «Pendiente» y se lo informa a Diego, sin corregirlo

### Requirement: Hallazgos que el agente corrige sin esperar
Los hallazgos de la revisión de código de severidad Media, Baja o Info que el revisor marcó delegables DEBEN (MUST) ser corregidos por el agente dentro del mismo change, sin esperar a Diego, salvo las excepciones del requirement siguiente. La decisión DEBE (MUST) quedar anotada como «Corregido (delegado)» con el commit o el test que lo muestra, y `npm run check` DEBE (MUST) volver a pasar.

#### Scenario: Hallazgo medio de código
- **CUANDO** la revisión de código reporta un hallazgo de severidad Media con una corrección que no requiere elegir comportamiento
- **ENTONCES** el agente lo corrige, anota «Corregido (delegado)» en `review.md` y repite `npm run check`
- **Y** muestra el hallazgo y la corrección a Diego en el resumen, sin esperar su respuesta para seguir

#### Scenario: Hallazgo informativo que se deja
- **CUANDO** un hallazgo Info no merece cambio de código
- **ENTONCES** el agente lo anota como «Se deja como está» con la razón, sin esperar a Diego

### Requirement: Hallazgos que esperan a Diego
Un hallazgo NO DEBE (MUST NOT) corregirse sin la decisión de Diego cuando es de severidad Alta o Crítica, cuando proviene de la revisión de seguridad (de cualquier severidad), o cuando corregirlo exige elegir un comportamiento o una regla de negocio que el requerimiento y el `design.md` no definen. Su decisión DEBE (MUST) quedar en «Pendiente» hasta que Diego decida, y mientras tanto la tarea de revisión NO DEBE (MUST NOT) marcarse, el change NO DEBE (MUST NOT) archivarse y el requerimiento NO DEBE (MUST NOT) pasar a ✅.

#### Scenario: Hallazgo de seguridad
- **CUANDO** la revisión de seguridad reporta un hallazgo, aunque sea de severidad Baja
- **ENTONCES** queda en «Pendiente» y el agente se lo muestra a Diego y espera

#### Scenario: Corrección que exige elegir comportamiento
- **CUANDO** un hallazgo Medio solo se corrige eligiendo entre dos comportamientos que ni el `design.md` ni la spec definen
- **ENTONCES** queda en «Pendiente» y el agente presenta las opciones a Diego

#### Scenario: Hallazgo alto
- **CUANDO** la revisión de código reporta un hallazgo de severidad Alta
- **ENTONCES** queda en «Pendiente» y el change no se archiva hasta que Diego decida

### Requirement: Resumen visible de la revisión
El resultado de cada revisión DEBE (MUST) mostrarse a Diego en la conversación y resumirse en el PR, con lo revisado, cada hallazgo, su decisión y lo corregido de forma delegada. Una línea de «sin hallazgos» NO DEBE (MUST NOT) bastar.

#### Scenario: Revisión con correcciones delegadas
- **CUANDO** el agente corrigió hallazgos de forma delegada
- **ENTONCES** el resumen en la conversación y en el PR los lista, cada uno con su corrección

### Requirement: Modo orquestador opcional
Cuando el change se aplica en modo orquestador, la sesión DEBE (MUST) coordinar y hablar con Diego, y cada tarea de `tasks.md` DEBE (MUST) implementarla un subagente con contexto limpio. La sesión DEBE (MUST) verificar cada tarea con `npm run check` y la lectura del diff antes de marcarla, y NO DEBE (MUST NOT) aceptar el «listo» del subagente sin esa verificación. Un subagente que encuentre una decisión que no es suya DEBE (MUST) devolverla a la sesión y detenerse. El modo NO DEBE (MUST NOT) ser obligatorio.

#### Scenario: Tarea implementada por un subagente
- **CUANDO** la sesión lanza un subagente para una tarea y este devuelve su diff y evidencia
- **ENTONCES** la sesión corre `npm run check` y lee el diff
- **Y** solo entonces marca la tarea en `tasks.md` con su evidencia y la commitea

#### Scenario: El subagente encuentra una decisión de negocio
- **CUANDO** un subagente descubre que la tarea requiere elegir una regla que ni el requerimiento ni el `design.md` definen
- **ENTONCES** se detiene y devuelve la pregunta a la sesión, que se la presenta a Diego

#### Scenario: Cambio chico
- **CUANDO** el change es de Markdown o de una sola tarea
- **ENTONCES** la sesión puede aplicarlo sin subagentes
