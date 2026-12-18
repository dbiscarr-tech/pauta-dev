# Spec Delta

## ADDED Requirements

### Requirement: Calidad percibida de las pantallas
Todo change que crea o cambia pantallas DEBE (MUST) comprobar, al probar en la app y al revisar el diff, los criterios de «Calidad percibida» de `standards/ui.md`: reutiliza el patrón y los componentes de la app, a lo sumo una acción principal por pantalla, los estados que la pantalla tiene con texto propio, textos reales en el idioma de la app, y coherencia con la pantalla existente más parecida. Los criterios NO DEBEN (MUST NOT) basarse en un juicio estético sin evidencia: cada uno se puede responder «sí» o «no» mirando la pantalla o el código. Una diferencia DEBE (MUST) quedar en la evidencia de la tarea o como hallazgo de severidad Baja o Info, que sube solo si rompe lo que promete el `design.md`.

#### Scenario: Pantalla con estado vacío sin texto
- **CUANDO** un change crea un listado y, sin datos, la pantalla muestra una tabla en blanco
- **ENTONCES** la prueba en la app o `/revisar-cambio` registra la diferencia con ese escenario
- **Y** no se acepta con un «se ve bien» sin evidencia

#### Scenario: Change sin pantallas
- **CUANDO** el change no crea ni cambia pantallas
- **ENTONCES** los criterios de calidad percibida no se aplican
