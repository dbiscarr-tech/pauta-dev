## ADDED Requirements

### Requirement: Instalar o ejecutar un paquete nuevo en Claude Code
En Claude Code, el hook DEBE (MUST) pedir confirmación cuando una línea instala un paquete por nombre con `npm`, `pnpm` o `yarn` (`add` o `install` con al menos un nombre) o ejecuta uno que no está en `node_modules/.bin` con `npx`, `pnpm dlx`, `yarn dlx` o `npm exec`. NO DEBE (MUST NOT) pedirla para `npm ci`, para `install` sin nombre ni para ejecutar lo que ya está en `node_modules/.bin`.

#### Scenario: Paquete por nombre
- **CUANDO** el agente intenta ejecutar `npm install zod`, `npm i -D zod`, `pnpm add zod` o `yarn add zod`
- **ENTONCES** pide confirmación

#### Scenario: Ejecución sin instalar
- **CUANDO** el agente intenta ejecutar `npx cowsay hola` y `cowsay` no está en `node_modules/.bin` del directorio de trabajo
- **ENTONCES** pide confirmación

#### Scenario: Lo ya instalado
- **CUANDO** el agente intenta ejecutar `npm ci`, `npm install`, `yarn install` o `npx tsc` con `tsc` en `node_modules/.bin`
- **ENTONCES** la política no pide confirmación

#### Scenario: Envuelto o encadenado
- **CUANDO** la instalación va tras `cd x &&`, `env X=1`, `sudo` o dentro de `$( )`
- **ENTONCES** pide confirmación, como cada comando de la línea
