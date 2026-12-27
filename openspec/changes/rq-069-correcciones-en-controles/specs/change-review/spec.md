# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Criterio recurrente de Diego pasa a regla`
- TO: `### Requirement: Criterio recurrente de Diego pasa a control o regla`

## MODIFIED Requirements

### Requirement: Criterio recurrente de Diego pasa a control o regla
Si al cerrar una revisión una decisión de Diego corrige algo ya corregido en otro `review.md` (archivado o en curso), el agente DEBE (MUST) señalarlo y proponer un issue con un control que lo impida (diseño, tipos, lint o CI, test) y el caso pasado con el que debe fallar; una regla (`estandar`) solo si ningún control sirve, diciendo por qué. NO DEBE (MUST NOT) crear el issue ni cambiar un estándar sin su aprobación.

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
