## RENAMED Requirements

- FROM: `### Requirement: Hallazgos de seguridad en modo automático`
- TO: `### Requirement: Hallazgos de seguridad en modo sin pausas`

## ADDED Requirements

### Requirement: La revisión de seguridad comprueba las aprobaciones
La revisión de seguridad DEBE (MUST) ejecutar el script de verificación de aprobaciones sobre cada aprobación anotada en `design.md` o `review.md` (omitir un control, revisión de seguridad sin contexto limpio, modo sin pausas) y anotar el resultado en su sección de `review.md`, con el mensaje completo que el script imprime para que se vea si el dueño aprobó o rechazó. El revisor DEBE (MUST) ejecutarlo él mismo: no acepta la salida que corrió quien implementó ni usa `--home`. Una aprobación que el script rechaza DEBE (MUST) ser un hallazgo que espera al dueño; una «sin verificar» DEBE (MUST) informarse al dueño y no autoriza nada. Cuando no hay aprobaciones anotadas, la revisión NO DEBE (MUST NOT) inventar la comprobación.

#### Scenario: Aprobación que el script rechaza
- **CUANDO** `design.md` anota «aprobado por el dueño» con una cita que no está en un mensaje suyo de esa sesión
- **ENTONCES** la revisión de seguridad registra un hallazgo que espera al dueño

#### Scenario: Aprobación verificada
- **CUANDO** el script confirma la cita, el `session_id` y el `uuid`
- **ENTONCES** `review.md` lo anota y no hay hallazgo

#### Scenario: Sin aprobaciones
- **CUANDO** el change no anota ninguna aprobación
- **ENTONCES** la revisión lo dice y no corre el script

## MODIFIED Requirements

### Requirement: Revisor independiente
La revisión DEBE (MUST) hacerse en un contexto limpio, sin la conversación de quien implementó: otro agente, subagente o sesión nueva. La de código es independiente con cualquier modelo; la de seguridad, solo con otro modelo. En la misma sesión es «no independiente» y NINGÚN hallazgo DEBE (MUST NOT) corregirse sin la decisión del dueño; la de seguridad DEBE (MUST) además tener, en cada corrida, su aprobación previa anotada.

#### Scenario: Revisión por otro modelo
- **CUANDO** el change se implementó con un modelo y la revisión la hace un subagente con otro modelo
- **ENTONCES** `review.md` anota ambos modelos y la marca como independiente

#### Scenario: Sin revisor distinto
- **CUANDO** no hay contexto limpio disponible y revisa quien implementó
- **ENTONCES** `review.md` marca la revisión «no independiente»
- **Y** el agente se lo informa al dueño en la conversación
- **Y** el revisor solo propone la corrección de cada hallazgo y todos quedan «espera al dueño», sin corregir nada

#### Scenario: Seguridad sin aprobación
- **CUANDO** toca revisión de seguridad, no hay contexto limpio y el dueño no la aprobó antes
- **ENTONCES** la tarea de revisión queda sin marcar y el agente pide la aprobación o espera un contexto limpio
- **Y** ningún agente ni subagente puede dar esa aprobación, tampoco en modo sin pausas

#### Scenario: Contexto limpio con el mismo modelo
- **CUANDO** el revisor es un subagente con contexto limpio pero del mismo modelo que implementó
- **ENTONCES** `review.md` marca la revisión de código «sí» y la de seguridad «parcial»
- **Y** la delegación de hallazgos aplica, y la auditoría informa la «parcial»

#### Scenario: Sesión nueva con otro modelo
- **CUANDO** el dueño abre una sesión nueva con otro modelo que revisa el diff
- **ENTONCES** `review.md` la marca independiente

### Requirement: Hallazgos que esperan al dueño
Un hallazgo NO DEBE (MUST NOT) corregirse sin el dueño cuando es Alto o Crítico, cuando es de seguridad (salvo lo que libera el modo sin pausas) o cuando exige elegir un comportamiento o una regla de negocio no definidos. Queda en «Pendiente» y, mientras tanto, la tarea de revisión no se marca, el change no se archiva y el requerimiento no pasa a ✅.

#### Scenario: Hallazgo de seguridad
- **CUANDO** la revisión de seguridad reporta un hallazgo, aunque sea Bajo, sin modo sin pausas
- **ENTONCES** queda en «Pendiente» y el agente se lo muestra al dueño y espera

#### Scenario: Corrección que exige elegir comportamiento
- **CUANDO** un hallazgo Medio solo se corrige eligiendo entre dos comportamientos que ni el `design.md` ni la spec definen
- **ENTONCES** queda en «Pendiente» y el agente presenta las opciones al dueño

#### Scenario: Hallazgo alto
- **CUANDO** una revisión reporta un hallazgo de severidad Alta, con o sin modo sin pausas
- **ENTONCES** queda en «Pendiente» y el change no se archiva hasta que el dueño decida

### Requirement: Revisión de seguridad de los cambios a agentes
La revisión de seguridad DEBE (MUST) aplicarse también cuando el diff cambia reglas, skills, permisos de agentes o automatizaciones que leen texto de terceros, y DEBE (MUST) comprobar que el cambio respeta los privilegios mínimos y el tratamiento del texto externo como dato. Un hallazgo de esta revisión DEBE (MUST) esperar la decisión del dueño, salvo lo que libera el modo sin pausas.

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

### Requirement: Hallazgos de seguridad en modo sin pausas
En modo sin pausas y con revisión de seguridad independiente («sí»), los hallazgos de seguridad Medios, Bajos e Info marcados delegables DEBEN (MUST) corregirse sin esperar al dueño. Dejar como está uno Medio o Bajo DEBE (MUST) esperarlo. `review.md` DEBE (MUST) anotar que el dueño activó el modo.

#### Scenario: Hallazgo medio de seguridad
- **CUANDO** en modo sin pausas una revisión independiente reporta un hallazgo Medio con una corrección que no exige elegir
- **ENTONCES** el agente lo corrige, anota «Corregido (delegado)» y lo lista en el PR

#### Scenario: Revisión parcial
- **CUANDO** la revisión de seguridad es «parcial» o «no»
- **ENTONCES** todos sus hallazgos esperan al dueño

#### Scenario: Aceptar el riesgo
- **CUANDO** el agente cree que un hallazgo Medio de seguridad no merece corrección
- **ENTONCES** lo deja en «Pendiente» con su razón
