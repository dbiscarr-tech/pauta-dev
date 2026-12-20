## ADDED Requirements

### Requirement: Cada escenario nuevo tiene su comprobación
La revisión de código DEBE (MUST) contrastar cada escenario nuevo o modificado de las specs del diff con una comprobación identificable (test, ancla de texto o comprobación manual con su motivo), y DEBE (MUST) reportar el que no la tenga.

#### Scenario: Escenario sin comprobación
- **CUANDO** el diff agrega un escenario cuya consecuencia ningún test ni comprobación anotada verifica
- **ENTONCES** la revisión reporta un hallazgo que nombra el escenario

#### Scenario: Escenarios con comprobación
- **CUANDO** cada escenario nuevo tiene su test o su comprobación anotada
- **ENTONCES** la revisión no reporta escenarios sin comprobación

#### Scenario: Tipo sin tests automáticos
- **CUANDO** el change es de análisis o decisión o de trámite
- **ENTONCES** la regla no se aplica, igual que el punto 1 de la Definición de terminado
