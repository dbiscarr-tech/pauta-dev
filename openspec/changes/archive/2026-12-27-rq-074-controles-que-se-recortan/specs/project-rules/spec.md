# Spec Delta

## ADDED Requirements

### Requirement: La propuesta lista lo que pierde un control
Las configuraciones de OpenSpec de la plantilla y de pauta-dev DEBEN (MUST) pedir que la propuesta que recorta, reescribe o mueve un control (regla, skill, permiso, paso del CI) liste cada comprobación que desaparece o se debilita y qué la reemplaza, o que queda sin reemplazo, para que el dueño apruebe esa lista.

#### Scenario: Se reescribe una regla y se pierde un paso
- **CUANDO** un change reescribe una regla y una de sus comprobaciones no queda en el texto nuevo
- **ENTONCES** la propuesta la nombra y dice qué la reemplaza o que queda sin reemplazo, antes de que el dueño la apruebe

#### Scenario: El change solo agrega
- **CUANDO** un change no recorta, reescribe ni mueve ningún control
- **ENTONCES** la regla no exige lista alguna

#### Scenario: Proyecto con config.yaml propio
- **CUANDO** el proyecto ya tenía `openspec/config.yaml` antes de este cambio
- **ENTONCES** no se modifica
