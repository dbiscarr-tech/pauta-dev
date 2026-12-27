## ADDED Requirements

### Requirement: La salida grande se acota
`global/METODO.md` DEBE (MUST) pedir que la salida de un comando que se espera grande se filtre, cuente o limite en vez de imprimirla entera.

#### Scenario: Registro largo
- **CUANDO** un comando va a imprimir miles de líneas
- **ENTONCES** el agente lo acota
