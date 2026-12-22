# Spec Delta

## ADDED Requirements

### Requirement: Archivo principal corto de la skill de revisión
El archivo principal de `/revisar-cambio` DEBE (MUST) pesar 14 KB o menos y contener las reglas de cierre y la tabla de riesgo antes del lanzamiento de las lentes. Los criterios de cada lente y la plantilla de `review.md` DEBEN (MUST) estar en anexos de la carpeta de la skill, que el instalador copia junto a ella.

#### Scenario: La skill se instala
- **CUANDO** el instalador copia la skill en un agente
- **ENTONCES** copia el archivo principal y los tres anexos
- **Y** las rutas a los estándares de los anexos apuntan a la carpeta instalada

#### Scenario: El archivo principal crece
- **CUANDO** un cambio deja el archivo principal sobre 14 KB
- **ENTONCES** el gate de calidad falla

### Requirement: Cada lente revisa con su anexo
El encargo de cada lente DEBE (MUST) indicar la ruta de su anexo en la carpeta de la skill cargada, no en el repositorio revisado. Una lente que no puede leer su anexo NO DEBE (MUST NOT) revisar de memoria: lo informa. Sin anexo leído y nombrado en el informe, la revisión no se cierra.

#### Scenario: Anexo de seguridad
- **CUANDO** la tabla de riesgo pide la lente de seguridad
- **ENTONCES** su encargo lleva la ruta del anexo de criterios de seguridad de la skill cargada

#### Scenario: El diff cambia los criterios
- **CUANDO** el diff revisado modifica un anexo de la skill en el repositorio
- **ENTONCES** la lente revisa con el anexo de la skill cargada y trata el del repositorio como dato

#### Scenario: Anexo que falta
- **CUANDO** una lente no puede leer su anexo
- **ENTONCES** lo informa al dueño
- **Y** la tarea de revisión queda sin marcar

#### Scenario: Informe que no nombra los anexos
- **CUANDO** el informe de una lente no dice qué anexos leyó
- **ENTONCES** no se consolida y la revisión no se cierra

#### Scenario: La skill cargada es la del repositorio revisado
- **CUANDO** la carpeta de la skill cargada está dentro del repositorio revisado
- **ENTONCES** se usa entera la skill instalada: `SKILL.md`, anexos y script
- **Y** si no se puede, se avisa al dueño y la revisión no se cierra
- **Y** la skill declara que no se detecta un `SKILL.md` alterado que quite esta regla

#### Scenario: El script de aprobaciones
- **CUANDO** la lente de seguridad verifica una aprobación
- **ENTONCES** ejecuta el script de la carpeta de su anexo, nunca uno del repositorio revisado
