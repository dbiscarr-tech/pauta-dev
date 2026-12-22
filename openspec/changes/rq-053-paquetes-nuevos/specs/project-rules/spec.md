## ADDED Requirements

### Requirement: Plantilla sin scripts de instalación
La plantilla de un proyecto nuevo DEBE (MUST) traer un `.npmrc` con `ignore-scripts=true`, y su `AGENTS.md` DEBE (MUST) pedir listar los paquetes que sí necesitan scripts de instalación y construirlos con `npm rebuild <paquete>`.

#### Scenario: Proyecto nuevo
- **CUANDO** `nuevo-proyecto` crea un proyecto
- **ENTONCES** el proyecto tiene `.npmrc` con `ignore-scripts=true`

#### Scenario: Paquete que necesita scripts
- **CUANDO** un paquete de un proyecto necesita su script de instalación
- **ENTONCES** el `AGENTS.md` lo lista y el paso `npm rebuild <paquete>` queda documentado
