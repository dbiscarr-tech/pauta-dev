## ADDED Requirements

### Requirement: Commit de origen en el manifiesto
Cuando el paquete corre desde un clon de git, `ia_dev setup` DEBE (MUST) registrar en cada sección que escribe el commit de origen (los 12 primeros caracteres de `HEAD`) y la ruta absoluta del clon. NO DEBE (MUST NOT) registrar nada si el paquete no está en un clon de git (p. ej. instalado desde npm) ni fallar por eso, ni modificar el contenido de los archivos instalados para llevar el commit. Un manifiesto sin esos campos DEBE (MUST) seguir leyéndose.

#### Scenario: Instalación desde el clon
- **CUANDO** el usuario corre `ia_dev setup` desde `~/Proyectos/pauta-dev`
- **ENTONCES** cada sección del manifiesto lleva el commit de `HEAD` y la ruta del clon, y los archivos instalados son los mismos que antes

#### Scenario: Instalación desde npm
- **CUANDO** el paquete corre sin carpeta `.git`
- **ENTONCES** `setup` termina igual y el manifiesto no lleva commit ni ruta

#### Scenario: Manifiesto anterior
- **CUANDO** existe un manifiesto sin commit ni ruta
- **ENTONCES** `setup` y `doctor` lo leen sin error y `setup` agrega los campos al volver a escribir
