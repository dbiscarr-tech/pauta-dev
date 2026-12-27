# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Criterio recurrente de Diego pasa a regla`
- TO: `### Requirement: Criterio recurrente de Diego pasa a control o regla`

## MODIFIED Requirements

### Requirement: Criterio recurrente de Diego pasa a control o regla
Al cerrar una revisión, el agente DEBE (MUST) buscar en `openspec/changes/archive/` y en el change en curso si una decisión de Diego corrige algo ya corregido; si es así, DEBE (MUST) señalárselo y proponer un issue con un control (el primero que sirva: diseño, tipos, lint o CI, test) y el caso pasado que lo hace fallar; regla (`estandar`) solo si ninguno sirve, diciendo por qué. NO DEBE (MUST NOT) crear el issue ni cambiar un estándar sin su aprobación.

#### Scenario: Misma corrección en dos revisiones
- **CUANDO** Diego corrige algo ya corregido en otro `review.md` y se puede detectar con un test o el CI
- **ENTONCES** el agente propone ese control, con el caso pasado con el que debe fallar, en el repositorio donde vive
- **Y** no lo crea hasta que Diego lo apruebe

#### Scenario: Corrección repetida sin control posible
- **CUANDO** ningún control sirve
- **ENTONCES** el agente propone el issue `estandar` con el borrador de la regla y dice por qué no hay control
- **Y** no lo crea hasta que Diego lo apruebe

#### Scenario: Corrección nueva
- **CUANDO** la corrección de Diego no aparece en otros `review.md`
- **ENTONCES** el agente no propone ningún control ni regla

#### Scenario: El issue va a otro repositorio
- **CUANDO** el control vive en un repositorio distinto del proyecto revisado
- **ENTONCES** el borrador describe el caso en términos generales, sin datos, rutas ni vulnerabilidades abiertas del proyecto
