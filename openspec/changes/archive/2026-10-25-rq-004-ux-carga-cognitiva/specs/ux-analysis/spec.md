# ux-analysis Specification

## Purpose
Definir cómo se analiza la experiencia de uso y la carga cognitiva de un change que toca pantallas, antes de diseñarlo y al verificarlo, para que los problemas de uso se detecten sin esperar a la app terminada.

## ADDED Requirements

### Requirement: Sección «Experiencia de uso» en el design
El `design.md` de un change que crea o cambia pantallas DEBE (MUST) incluir una sección «Experiencia de uso» con: el usuario y su contexto, la tarea y su flujo (camino feliz y errores previsibles), la carga cognitiva por pantalla (decisiones y datos que se muestran, y qué se oculta, pre-llena o difiere), las heurísticas de Nielsen que aplican, los criterios de accesibilidad cognitiva de WCAG 2.2 que aplican y lo descartado con su razón. Un change sin pantallas NO DEBE (MUST NOT) exigirla.

#### Scenario: Change con pantallas
- **CUANDO** un change crea o cambia una pantalla
- **ENTONCES** su `design.md` incluye la sección «Experiencia de uso» con los puntos indicados

#### Scenario: Change sin pantallas
- **CUANDO** un change no toca pantallas
- **ENTONCES** no se le exige la sección ni el análisis

### Requirement: Skill /analizar-ux
La skill `/analizar-ux` DEBE (MUST) leer el change, la sección de interfaz de `standards/ui.md` y las pantallas existentes, y entregar en la conversación el borrador de la sección «Experiencia de uso» con una recomendación y un recorrido cognitivo de la tarea (¿sabe qué hacer?, ¿ve cómo hacerlo?, ¿entiende el resultado?). La skill NO DEBE (MUST NOT) decidir, editar código ni escribir el `design.md`; la decisión es de Diego.

#### Scenario: Borrador para un change
- **CUANDO** Diego invoca `/analizar-ux` sobre un change con pantallas
- **ENTONCES** recibe el borrador de la sección y una recomendación, sin que se modifique ningún archivo

### Requirement: Verificación contra el diseño
Al probar la app corriendo (paso 4 de la «Definición de terminado»), el agente DEBE (MUST) contar los pasos de la tarea, las decisiones por pantalla y revisar los mensajes de error, y compararlos con lo que prometió la sección «Experiencia de uso»; una diferencia DEBE (MUST) quedar registrada como evidencia o como hallazgo.

#### Scenario: Prueba con diferencia
- **CUANDO** la tarea en la app corriendo toma más pasos o decisiones que los prometidos en el `design.md`
- **ENTONCES** la diferencia queda anotada en la evidencia de la tarea o como hallazgo de la revisión
