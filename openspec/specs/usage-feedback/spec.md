# usage-feedback Specification

## Purpose
Definir qué hace el agente con lo que el dueño observa al usar algo ya entregado, para que el problema se corrija y lo que lo dejó pasar no quede igual.

## Requirements

### Requirement: Clasificación de la observación de uso
Cuando el dueño observa un problema en algo ya entregado, el agente DEBE (MUST) decirle si es un criterio incumplido, un criterio que falta o un gusto de esa app, y actuar según el caso: corregir la app y sus tests sin editar la regla, skill o estándar que lo dejó pasar (su cambio se propone como issue con aprobación), proponer la regla con un issue `estandar` (con aprobación del dueño) o anotarlo en `docs/decisiones.md`.

#### Scenario: Criterio que falta
- **CUANDO** el dueño observa algo que ninguna regla ni chequeo pedía
- **ENTONCES** el agente corrige la app y propone la regla antes de crear el issue

### Requirement: Cierre contra la frase original
El requerimiento que nace de una observación DEBE (MUST) citar las palabras del dueño, y la prueba en la app mostrar cómo quedó resuelta.

#### Scenario: Prueba de una observación
- **CUANDO** se prueba en la app un cambio que nace de una observación
- **ENTONCES** la evidencia cita la frase y muestra una captura del resultado

#### Scenario: Falló un estándar o una skill
- **CUANDO** el criterio incumplido lo debía comprobar una regla, skill o estándar
- **ENTONCES** el agente no lo edita y propone el cambio como issue, que crea solo con la aprobación del dueño
