## ADDED Requirements

### Requirement: Reglas de imágenes de contenedor en el catálogo
El catálogo DEBE (MUST) decir cómo construir, verificar y ejecutar una imagen de contenedor, con cuándo se exige cada regla. Las reglas NO DEBEN (MUST NOT) depender de una organización, sus redes o sus costos.

#### Scenario: El agente construye una imagen
- **CUANDO** un change escribe o cambia un `Dockerfile` cuya imagen se despliega
- **ENTONCES** `standards/infrastructure.md` da la regla de construcción, de imagen base y su verificación

#### Scenario: Proyecto que no usa contenedores
- **CUANDO** un proyecto no despliega ni distribuye una imagen
- **ENTONCES** las reglas de imagen no se le exigen

### Requirement: El agente lee las reglas antes de construir
Las reglas globales del agente DEBEN (MUST) apuntar a `standards/infrastructure.md` en el índice «Antes de X, lee Y», para un `Dockerfile` o un despliegue con contenedores.

#### Scenario: Instalación
- **CUANDO** se corre `ia_dev setup`
- **ENTONCES** el archivo queda instalado junto al resto del catálogo y el índice lo nombra
