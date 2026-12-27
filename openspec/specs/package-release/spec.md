# package-release Specification

## Purpose
Fijar cómo se nombra, se instala y se publica el paquete `pauta-dev`: registro público de npm, instalación sin token y publicación solo desde CI con procedencia y sin secretos guardados.

## Requirements

### Requirement: Paquete público instalable sin credenciales
El paquete DEBE (MUST) llamarse `pauta-dev`, publicarse en el registro público de npm y poder instalarse con `npx pauta-dev@latest setup` sin que el usuario configure un token. DEBE (MUST) exponer el comando `pauta-dev` y conservar `ia_dev` como alias del mismo programa.

#### Scenario: Instalación sin configuración
- **CUANDO** un desarrollador corre `npx pauta-dev@latest setup` en una máquina con Node.js 24 y sin configuración de npm
- **ENTONCES** npm descarga el paquete sin pedir credenciales y corre el instalador

#### Scenario: Nombre y registro declarados
- **CUANDO** se lee `package.json`
- **ENTONCES** el nombre es `pauta-dev`, los binarios `pauta-dev` e `ia_dev` apuntan al mismo archivo y no hay un registro privado en `publishConfig`

#### Scenario: Los dos comandos
- **CUANDO** el paquete está instalado y el usuario corre `pauta-dev --version` e `ia_dev --version`
- **ENTONCES** los dos muestran la misma versión y ninguno agrega avisos

### Requirement: Publicación solo desde CI, con procedencia
Una versión DEBE (MUST) publicarse únicamente desde el workflow de release, al crear un tag `v*` cuyo número coincide con la versión de `package.json`. La publicación DEBE (MUST) usar trusted publishing (OIDC) con procedencia, y NO DEBE (MUST NOT) usar un token guardado como secreto del repositorio. Cada versión DEBE (MUST) tener su GitHub Release con el SBOM.

#### Scenario: Tag que no coincide con la versión
- **CUANDO** se crea el tag `v9.9.9` y `package.json` dice `0.3.0`
- **ENTONCES** el workflow falla antes de publicar

#### Scenario: Versión publicada
- **CUANDO** se crea el tag de una versión válida y el check pasa
- **ENTONCES** el paquete se publica con procedencia y el GitHub Release lleva el SBOM adjunto

#### Scenario: Sin secretos de publicación
- **CUANDO** se revisa el workflow de release
- **ENTONCES** no lee ningún secreto de npm ni `GITHUB_TOKEN` para publicar, y solo pide `id-token: write` y `contents: write`

### Requirement: El modelo de venta no viaja en el paquete público
El paquete publicado en npm NO DEBE (MUST NOT) incluir `products/`. El perfil `personal` DEBE (MUST) seguir funcionando cuando el paquete no trae `products/`: instala todo lo demás y avisa que los productos no vienen en el paquete y cómo instalarlos desde un clon.

#### Scenario: Paquete sin productos
- **CUANDO** se corre `setup --perfil personal` desde un paquete sin `products/`
- **ENTONCES** el instalador termina sin error, instala las reglas y los estándares, y muestra el aviso de que los productos se instalan desde un clon

#### Scenario: Contenido del paquete
- **CUANDO** se revisa la lista de archivos que publica `npm pack`
- **ENTONCES** ningún archivo está bajo `products/`
