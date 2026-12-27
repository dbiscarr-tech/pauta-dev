## MODIFIED Requirements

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
