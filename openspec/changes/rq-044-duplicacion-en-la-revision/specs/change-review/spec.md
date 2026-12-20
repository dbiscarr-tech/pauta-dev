## ADDED Requirements

### Requirement: La revisión de código busca duplicados del diff
La revisión de código DEBE (MUST) buscar, por cada función, validación o regla nueva del diff, una equivalente en el repositorio y en el kit, y el hallazgo DEBE (MUST) citar las dos ubicaciones. NO DEBE (MUST NOT) reportar como duplicado lo que cambia por razones distintas.

#### Scenario: Duplicado con otro nombre
- **CUANDO** el diff agrega una validación equivalente a una existente, con otro nombre y la misma condición
- **ENTONCES** la revisión reporta un hallazgo que cita la ubicación nueva y la existente

#### Scenario: Función sin equivalente
- **CUANDO** el diff agrega una función que no tiene equivalente en el repositorio ni en el kit
- **ENTONCES** la revisión no reporta duplicación

#### Scenario: Parecidas por razones distintas
- **CUANDO** el diff agrega una regla de forma parecida a una existente pero con una regla de negocio distinta
- **ENTONCES** la revisión no reporta duplicación
