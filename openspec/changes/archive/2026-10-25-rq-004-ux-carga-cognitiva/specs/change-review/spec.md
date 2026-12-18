## ADDED Requirements

### Requirement: Criterio de UX en la revisión
Cuando el change crea o cambia pantallas, la revisión de código DEBE (MUST) incluir un criterio de UX: que el diff cumpla la sección «Experiencia de uso» del `design.md` (flujo, carga por pantalla, mensajes de error y accesibilidad cognitiva). Los hallazgos de UX DEBEN (MUST) registrarse en la revisión de código con severidad Media, Baja o Info.

#### Scenario: Pantalla que excede lo diseñado
- **CUANDO** una pantalla del diff pide más decisiones de las que el `design.md` prometió
- **ENTONCES** la revisión registra un hallazgo de UX en la revisión de código

#### Scenario: Change sin pantallas
- **CUANDO** el diff no toca pantallas
- **ENTONCES** la revisión no aplica el criterio de UX
