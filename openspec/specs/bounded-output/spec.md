# bounded-output Specification

## Purpose
Que la salida grande de un comando no llene el contexto de la sesión, sin ocultar el resultado de un control ni recortar lo que lee una revisión.

## Requirements

### Requirement: La salida grande se acota
`global/METODO.md` DEBE (MUST) pedir que la salida de un comando que se espera grande se filtre, cuente o limite, conservando su código de salida. NO DEBE (MUST NOT) recortar lo que lee un control o una revisión.

#### Scenario: Registro largo
- **CUANDO** un comando va a imprimir miles de líneas
- **ENTONCES** el agente lo acota

#### Scenario: Control que falla
- **CUANDO** el agente acota la salida de un control que falla
- **ENTONCES** conserva su código de salida

#### Scenario: Diff en revisión
- **CUANDO** una revisión lee un diff largo
- **ENTONCES** lo lee entero, sin recortarlo
