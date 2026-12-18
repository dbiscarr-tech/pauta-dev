## REMOVED Requirements

### Requirement: Ninguna credencial
**Reason**: Hablaba de un paquete privado en GitHub Packages. El paquete pasa a ser público y la regla de fondo (no escribir ni pedir credenciales) vive en el requisito que lo reemplaza.
**Migration**: Ver «Instalación sin credenciales».

## ADDED Requirements

### Requirement: Instalación sin credenciales
El instalador NO DEBE (MUST NOT) escribir tokens ni credenciales en ningún archivo, ni pedirlos. Instalarlo DEBE (MUST) depender solo de la configuración de npm del usuario, sin requerir un token.

#### Scenario: Instalación del paquete público
- **CUANDO** el usuario corre `npx pauta-dev@latest setup`
- **ENTONCES** no se le pide ningún token y el instalador no escribe credenciales en ningún archivo
