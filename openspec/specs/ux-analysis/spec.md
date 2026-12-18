# ux-analysis Specification

## Purpose
Definir cómo se analiza la experiencia de uso y la carga cognitiva de un change que toca pantallas, antes de diseñarlo y al verificarlo, para que los problemas de uso se detecten sin esperar a la app terminada.

## Requirements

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

### Requirement: Recomendación de navegación
Cuando un change crea o cambia el menú o las pestañas, `/analizar-ux` DEBE (MUST) aplicar la regla de navegación de `standards/ui.md`, decir qué forma recomienda (menú plano, submenú o pestañas) y por qué, y comparar las dos formas posibles contando los clics de las tareas frecuentes. La decisión es del dueño.

#### Scenario: Tres vistas de una misma cosa
- **CUANDO** una sección tiene lista, priorización y calendario de las mismas iniciativas
- **ENTONCES** la skill recomienda pestañas dentro de la página y muestra los clics de ambas formas

#### Scenario: Lugares distintos
- **CUANDO** un rol ve más de 6 páginas y una sección reúne varias con datos y tareas distintos
- **ENTONCES** la skill recomienda un submenú en la barra lateral

### Requirement: Criterios de calidad percibida
Todo change que crea o cambia pantallas DEBE (MUST) comprobar, al probar en la app y al revisar el diff, los criterios de «Calidad percibida» de `standards/ui.md`: reutiliza el patrón y los componentes de la app, a lo sumo una acción principal por pantalla, los estados que la pantalla tiene con texto propio, textos reales en el idioma de la app y coherencia con la pantalla existente más parecida. Los de visibilidad y de una sola tarea están en «Visibilidad y una sola tarea por pantalla».

#### Scenario: Pantalla con estado vacío sin texto
- **CUANDO** un change crea un listado y, sin datos, la pantalla muestra una tabla en blanco
- **ENTONCES** la prueba en la app o `/revisar-cambio` registra la diferencia con ese escenario
- **Y** no se acepta con un «se ve bien» sin evidencia

#### Scenario: Change sin pantallas
- **CUANDO** el change no crea ni cambia pantallas
- **ENTONCES** los criterios de calidad percibida no se aplican

### Requirement: Visibilidad y una sola tarea por pantalla
Todo change que crea o cambia pantallas DEBE (MUST) comprobar también, al probar en la app y al revisar el diff, esos criterios de `standards/ui.md`: que la pantalla muestre dónde se está de un vistazo (texto 4,5:1 y marca 3:1 contra los colores que la rodean, en claro y oscuro) y que tenga una sola tarea: la que mezcla se separa en pestañas si son vistas de la misma cosa, en una vista de edición si es editar o en otro lugar del menú si es otra tarea.

#### Scenario: Documento que se lee e imprime entero
- **CUANDO** una pantalla es un documento que se lee e imprime entero
- **ENTONCES** queda junto, con índice y sin controles de edición o emisión

#### Scenario: Pantalla que repite su contenido en un formulario
- **CUANDO** una pantalla muestra un documento y debajo el formulario que lo edita
- **ENTONCES** la revisión lo señala como diferencia de «Calidad percibida»

### Requirement: Evidencia de la calidad percibida
Los criterios de calidad percibida NO DEBEN (MUST NOT) basarse en un juicio estético sin evidencia: cada uno se puede responder «sí» o «no» mirando la pantalla o el código. Una diferencia DEBE (MUST) quedar en la evidencia de la tarea o como hallazgo de severidad Baja o Info, que sube solo si rompe lo que promete el `design.md`.

#### Scenario: Diferencia sin consecuencia mayor
- **CUANDO** una pantalla se aparta de un criterio sin romper lo que promete el `design.md`
- **ENTONCES** queda en la evidencia de la tarea o como hallazgo de severidad Baja o Info
