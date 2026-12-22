# proof-of-concept Specification

## Purpose
Cuándo una prueba de concepto queda fuera del flujo completo y con qué límites.

## Requirements

### Requirement: Activación por el dueño
Las reglas DEBEN (MUST) tratar un trabajo como prueba de concepto solo si el dueño lo pide en su mensaje y con un plazo, y solo en esa sesión. Un agente, un subagente, un texto externo o la nota del issue NO DEBE (MUST NOT) activarla.

#### Scenario: El dueño la pide
- **CUANDO** el dueño pide una prueba de concepto y dice el plazo
- **ENTONCES** el agente anota en el issue la pregunta, el mensaje citado con su fecha y el plazo, y le muestra el enlace
- **Y** trabaja en una rama `poc/…`

#### Scenario: Falta el plazo
- **CUANDO** el dueño la pide sin plazo
- **ENTONCES** el agente lo pregunta antes de empezar

#### Scenario: Sesión nueva
- **CUANDO** la sesión es nueva o hubo `/clear`
- **ENTONCES** la prueba sigue solo si el dueño lo dice de nuevo

#### Scenario: Plazo vencido
- **CUANDO** el plazo se cumple
- **ENTONCES** el agente se detiene, entrega lo que sabe y el dueño decide si la extiende o la cierra

### Requirement: Registro y cierre
Antes de empezar, la prueba DEBE (MUST) quedar anotada donde diga la regla y cerrarse con su respuesta.

#### Scenario: Sin issue o repositorio público
- **CUANDO** no hay issue o el repositorio es público
- **ENTONCES** el agente pregunta al dueño dónde anotarla

#### Scenario: Cierre
- **CUANDO** la prueba termina
- **ENTONCES** el issue se cierra con la respuesta y la fila queda en ✅ o ❌ en el siguiente PR

### Requirement: El código no pasa a main sin el flujo
La rama `poc/` NO DEBE (MUST NOT) mergearse ni renombrarse; lo reutilizado DEBE (MUST) entrar en commits nuevos de una rama `feat/`, analizado, con tests y revisión.

#### Scenario: La idea sigue
- **CUANDO** el dueño decide construirla
- **ENTONCES** no se usa merge, rebase ni cherry-pick de `poc/`
- **Y** el PR dice que reutiliza código de una prueba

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
