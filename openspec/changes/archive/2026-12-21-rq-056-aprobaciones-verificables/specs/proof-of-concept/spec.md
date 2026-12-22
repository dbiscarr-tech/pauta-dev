## ADDED Requirements

### Requirement: Límites de la prueba de concepto
La prueba queda fuera del catálogo (salvo `security.md`), OpenSpec, tests, revisión, PR y Definición de terminado. NO DEBE (MUST NOT) usar datos reales, tocar producción ni quedar accesible a terceros. La sección de seguridad del método DEBE (MUST) seguir rigiendo.

#### Scenario: Integración y paquetes
- **CUANDO** la prueba usa un sistema externo o un paquete nuevo
- **ENTONCES** usa solo credenciales de prueba
- **Y** comprueba nombre y autor del paquete y lo instala con `--ignore-scripts`

#### Scenario: Subir la rama
- **CUANDO** el remoto es público, despliega ramas o corre workflows con secretos
- **ENTONCES** la rama queda local

#### Scenario: Modo sin pausas
- **CUANDO** el modo sin pausas está activo
- **ENTONCES** subir `poc/` pregunta igual

## REMOVED Requirements

### Requirement: Límites de la excepción
**Reason**: el requisito se reemplaza por «Límites de la prueba de concepto», con el mismo texto y el escenario del modo con el nombre nuevo («modo sin pausas»); un escenario no se puede renombrar en un `MODIFIED`.
**Migration**: ver «Límites de la prueba de concepto».
