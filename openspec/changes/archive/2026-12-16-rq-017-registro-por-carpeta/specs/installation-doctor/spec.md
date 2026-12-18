## ADDED Requirements

### Requirement: Diagnóstico de todas las carpetas
`ia_dev doctor` DEBE (MUST) revisar todas las instalaciones registradas, cada una contra su propia carpeta y sin depender de las variables de entorno con que se ejecuta, e identificar la carpeta de cada una en el informe. Si la carpeta de una instalación ya no existe, DEBE (MUST) decirlo y explicar cómo quitar su registro, sin quitarlo.

#### Scenario: Dos cuentas
- **CUANDO** hay instalaciones de Claude Code en `~/.claude` y `~/.claude-work` y se corre `doctor` sin `CLAUDE_CONFIG_DIR`
- **ENTONCES** informa las dos, cada una con su carpeta
- **Y** si ambas están al día, termina con código 0

#### Scenario: Carpeta borrada
- **CUANDO** se borró la carpeta de una instalación registrada
- **ENTONCES** `doctor` informa que esa carpeta no existe, explica cómo quitar su registro y termina con código 1 sin escribir nada
