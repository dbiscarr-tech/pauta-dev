# Spec Delta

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
- **Y** ningún agente ni subagente puede dar esa aprobación, tampoco en modo automático

#### Scenario: Contexto limpio con el mismo modelo
- **CUANDO** el revisor es un subagente con contexto limpio pero del mismo modelo que implementó
- **ENTONCES** `review.md` marca la revisión de código «sí» y la de seguridad «parcial»
- **Y** la delegación de hallazgos aplica, y la auditoría informa la «parcial»

#### Scenario: Sesión nueva con otro modelo
- **CUANDO** el dueño abre una sesión nueva con otro modelo que revisa el diff
- **ENTONCES** `review.md` la marca independiente

### Requirement: Roles de los subagentes
Quien investiga o analiza DEBE (MUST) limitarse a leer, con un tipo de solo lectura donde exista, salvo el informe que su skill escribe en la ruta que las reglas nombran y el árbol temporal de `/auditar-normas`; documentar es implementar. Quien revisa NO DEBE (MUST NOT) escribir fuera de `review.md`; sin OpenSpec la sesión pone su texto en el PR. Quien implementa NO DEBE (MUST NOT) commitear, publicar ni usar credenciales de producción.

#### Scenario: Revisión sin OpenSpec
- **CUANDO** un subagente revisa un diff de un proyecto sin OpenSpec
- **ENTONCES** devuelve el texto y la sesión lo pone en el PR, sin que el subagente escriba archivos

#### Scenario: Informe de una skill
- **CUANDO** un subagente corre `/recorrido-arquitectura`
- **ENTONCES** el único archivo que puede escribir es su informe en `docs/arquitectura/`
