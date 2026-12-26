# Spec Delta

## ADDED Requirements

### Requirement: Instalación sin permisos a la vista
`ia_dev doctor` DEBE (MUST) indicar en cada carpeta de un agente con permisos instalables cuyo perfil no los incluye que está sin ellos, sin cambiar por eso el código de salida.

#### Scenario: Carpeta con perfil base
- **CUANDO** Claude Code tiene instalado `base` y todo está al día
- **ENTONCES** `doctor` dice que esa carpeta no tiene el hook de permisos por su perfil y termina con código 0

#### Scenario: Carpeta con permisos
- **CUANDO** el perfil instalado incluye permisos
- **ENTONCES** no aparece ese aviso
