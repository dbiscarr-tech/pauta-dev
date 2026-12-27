## ADDED Requirements

### Requirement: Reproducir antes de corregir
Antes de corregir un error, el agente DEBE (MUST) reproducirlo y comprobar el arreglo contra esa reproducción.

#### Scenario: Error reproducible
- **CUANDO** el agente va a corregir un error que puede reproducir
- **ENTONCES** lo reproduce antes de cambiar el código
- **Y** comprueba el arreglo sobre esa misma reproducción

#### Scenario: No se puede reproducir
- **CUANDO** el error no se puede reproducir
- **ENTONCES** el agente lo dice y no presenta el arreglo como comprobado

### Requirement: Probar el supuesto que falla
Si dos arreglos basados en el mismo supuesto fallan, el agente DEBE (MUST) escribir el supuesto y probarlo antes del tercero.

#### Scenario: Dos arreglos fallidos
- **CUANDO** dos arreglos que parten del mismo supuesto no corrigen el error
- **ENTONCES** el agente escribe el supuesto y lo comprueba antes de intentar otro arreglo
