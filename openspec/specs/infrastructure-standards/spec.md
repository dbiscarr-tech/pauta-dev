# infrastructure-standards Specification

## Purpose
Reglas de infraestructura del catálogo, hoy las de imágenes de contenedor: qué usar al construir, verificar y ejecutar una imagen, cuándo se exige y cuándo las lee el agente.

## Requirements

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

### Requirement: La imagen de release lleva solo lo que ejecuta
El catálogo DEBE (MUST) exigir que la imagen que se despliega o se distribuye no incluya herramientas, fuentes, dependencias ni archivos que no usa al ejecutarse.

#### Scenario: Herramienta de depuración en la imagen
- **CUANDO** un `Dockerfile` instala en la imagen de release un editor o un cliente de base de datos que el programa no usa
- **ENTONCES** la regla pide quitarlo y depurar con una imagen aparte

#### Scenario: Imagen de desarrollo
- **CUANDO** la imagen es de desarrollo o de tareas de operación y no se publica como release
- **ENTONCES** esta regla no se le exige

#### Scenario: Base de un producto de terceros
- **CUANDO** la imagen parte de la imagen de un producto de terceros que trae compilador u otros archivos que no usa
- **ENTONCES** la regla se exige a lo que agrega el `Dockerfile`, y las vulnerabilidades de la base siguen contando en la verificación
