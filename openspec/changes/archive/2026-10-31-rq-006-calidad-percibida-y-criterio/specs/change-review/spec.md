# Spec Delta

## ADDED Requirements

### Requirement: Criterio recurrente de Diego pasa a regla
Al cerrar una revisión, si una decisión de Diego corrige algo que ya corrigió en otro `review.md` (el agente DEBE (MUST) buscarlo en `openspec/changes/archive/` y en el change en curso), el agente DEBE (MUST) señalárselo en la conversación y proponerle abrir un issue con la etiqueta `estandar` y el borrador de la regla, por el proceso de «Proceso en cada funcionalidad» del catálogo. El agente NO DEBE (MUST NOT) crear el issue ni cambiar un estándar sin su aprobación. Si no hay una corrección repetida, no se propone nada.

#### Scenario: Misma corrección en dos revisiones
- **CUANDO** Diego corrige en un hallazgo algo que ya corrigió en un `review.md` archivado
- **ENTONCES** el agente se lo señala y propone el issue `estandar` con el borrador
- **Y** no lo crea hasta que Diego lo apruebe

#### Scenario: Corrección nueva
- **CUANDO** la corrección de Diego no aparece en otros `review.md`
- **ENTONCES** el agente no propone ninguna regla
