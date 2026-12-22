## MODIFIED Requirements

### Requirement: Detenerse cuando no avanza
Si una verificación sigue fallando tras unos 3 intentos reales sin avance, el agente DEBE (MUST) detenerse e informar qué falla, qué probó y qué propone.

#### Scenario: Sigue fallando
- **CUANDO** una verificación sigue fallando tras unos 3 intentos reales sin avance
- **ENTONCES** el agente se detiene e informa, también en modo sin pausas

#### Scenario: Avance claro
- **CUANDO** cada intento resuelve una falla distinta y queda menos por corregir
- **ENTONCES** el agente puede seguir
