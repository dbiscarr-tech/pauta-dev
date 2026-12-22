## ADDED Requirements

### Requirement: Plantilla sin scripts de instalación
La plantilla de un proyecto nuevo DEBE (MUST) traer un `.npmrc` con `ignore-scripts=true`, y ese archivo DEBE (MUST) dejar escrito dónde se listan los paquetes que sí necesitan scripts de instalación y que se construyen con `npm rebuild <paquete>`.

#### Scenario: Proyecto nuevo
- **CUANDO** `nuevo-proyecto` crea un proyecto
- **ENTONCES** el proyecto tiene `.npmrc` con `ignore-scripts=true`

#### Scenario: Paquete que necesita scripts
- **CUANDO** un paquete de un proyecto necesita su script de instalación
- **ENTONCES** se lista en el `.npmrc` del proyecto y el paso `npm rebuild <paquete>` queda documentado ahí
