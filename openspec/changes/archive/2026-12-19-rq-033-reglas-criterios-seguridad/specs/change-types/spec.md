# Spec Delta

## MODIFIED Requirements

### Requirement: Puntos que no aplican por tipo
En los tipos análisis o decisión y trámite, el punto 1 de la «Definición de terminado» NO DEBE (MUST NOT) exigirse; los puntos 6 y 7 DEBEN (MUST) cumplirse si hay repositorio y PR, y si no, el change cierra con su evidencia en el issue. El punto 3 en análisis o decisión DEBE (MUST) omitirse solo si el entregable no toca reglas, skills, estándares ni permisos de agentes y el diff no cumple ninguna condición de la revisión de seguridad.

#### Scenario: Análisis que deja un estándar
- **CUANDO** un change de análisis o decisión entrega un documento que pasa a ser una entrada de `standards/`
- **ENTONCES** rige la revisión del punto 3 sin cambios

#### Scenario: Análisis que toca una condición de seguridad
- **CUANDO** un change de análisis o decisión agrega una dependencia o una automatización que lee texto de terceros
- **ENTONCES** rige la revisión del punto 3, con la de seguridad
