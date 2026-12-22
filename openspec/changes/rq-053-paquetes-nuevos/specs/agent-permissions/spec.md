## ADDED Requirements

### Requirement: Instalar o ejecutar un paquete nuevo en Claude Code
En Claude Code, el hook DEBE (MUST) pedir confirmación cuando una línea instala, crea desde, enlaza o descarga un paquete por nombre con `npm`, `pnpm`, `yarn`, `bun` o `corepack`, o ejecuta uno que no está en `node_modules/.bin` con `npx`, `npm exec` o `bunx`, y cuando intenta apagar `ignore-scripts`. NO DEBE (MUST NOT) pedirla para `npm ci`, `install` sin nombre ni lo ya instalado.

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

#### Scenario: Create, link y dlx
- **CUANDO** el agente intenta ejecutar `npm create vite`, `npm link zod` o `pnpm dlx tsc`
- **ENTONCES** pide confirmación, aunque `tsc` esté en `node_modules/.bin`, porque `dlx` siempre descarga

#### Scenario: Opciones que desplazan el nombre
- **CUANDO** el agente intenta ejecutar `npm --tag latest install evil-pkg`, `yarn workspace web add evil-pkg` o `corepack pnpm add evil`
- **ENTONCES** pide confirmación

#### Scenario: Apagar ignore-scripts
- **CUANDO** el agente intenta ejecutar `npm ci --ignore-scripts=false`, `npm_config_ignore_scripts=false npm ci` o `npm config set ignore-scripts false`
- **ENTONCES** pide confirmación

#### Scenario: Sin paquete
- **CUANDO** el agente intenta ejecutar `npm init -y`, `npm link`, `npm install --omit dev` o `npm run build -- --watch`
- **ENTONCES** la política no pide confirmación
