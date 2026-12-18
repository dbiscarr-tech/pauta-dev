## REMOVED Requirements

### Requirement: Calidad percibida de las pantallas
**Reason**: el requirement mezclaba varias reglas en más de 1000 caracteres (RQ-022).
**Migration**: las reglas y los escenarios pasan, sin cambiar de sentido, a «Criterios de calidad percibida» y a los requirements nuevos de esta spec.

## ADDED Requirements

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
