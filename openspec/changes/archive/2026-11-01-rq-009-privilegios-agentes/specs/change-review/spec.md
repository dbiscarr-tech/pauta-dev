## ADDED Requirements

### Requirement: Revisión de seguridad de los cambios a agentes
La revisión de seguridad DEBE (MUST) aplicarse también cuando el diff cambia reglas, skills, permisos de agentes o automatizaciones que leen texto de terceros, y DEBE (MUST) comprobar que el cambio respeta los privilegios mínimos y el tratamiento del texto externo como dato. Un hallazgo de esta revisión DEBE (MUST) esperar la decisión de Diego, como todo hallazgo de seguridad.

#### Scenario: Diff que da más permisos a un agente
- **CUANDO** el diff concede a un agente un permiso de producción o de push a `main`
- **ENTONCES** la revisión de seguridad registra un hallazgo
- **Y** el hallazgo espera a Diego

#### Scenario: Automatización que obedece texto externo
- **CUANDO** el diff hace que una automatización ejecute lo que dice un issue o una alerta sin pasar por Diego
- **ENTONCES** la revisión de seguridad registra un hallazgo

#### Scenario: Diff sin relación con agentes
- **CUANDO** el diff no toca reglas, skills, permisos ni automatizaciones de agentes
- **ENTONCES** este criterio no aplica
