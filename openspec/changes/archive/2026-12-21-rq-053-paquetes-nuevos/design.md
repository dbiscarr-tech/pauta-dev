# Design

## Context

- `guard.mjs` juzga cada comando de la línea con `judge(words)`: `git`, `rm`, `find`, `claude` y `gh` tienen su función y `program()` ya quita envoltorios (`sudo`, `env`, `xargs`…) y variables. `npm` y sus parientes no se miran, así que hoy `npm install <paquete>` pasa sin opinión del hook.
- El JSON que Claude Code manda al hook trae `cwd`; hoy el hook no lo usa.
- Este repositorio solo tiene devDependencies (`@types/node`, `eslint`, `typescript`, `typescript-eslint`) y el lockfile no marca ninguna con `hasInstallScript`; sus scripts de `package.json` no usan `pre*` ni `post*`. No tiene `.npmrc`.
- La plantilla de CI de `nuevo-proyecto` instala con `npm ci`.

## Goals / Non-Goals

**Goals:** que un paquete nuevo no corra código al instalarse, que el agente lo compruebe antes de agregarlo y que el hook pregunte cuando el nombre sale del agente.

**Non-Goals:** `npm update` y la reinstalación de lo que ya está en el lockfile, un `.npmrc` en la carpeta personal o en proyectos existentes, y el token de `gh` (RQ-054).

## Decisions

1. **`.npmrc` por proyecto, no global.** Se agrega a este repositorio y a la plantilla de `nuevo-proyecto`. No se escribe `~/.npmrc` ni lo escribe `ia_dev setup`: sería salir de las carpetas de configuración de los agentes, afectaría a todo lo que Diego instala fuera de estos proyectos y puede romper paquetes que necesitan su script. `ignore-scripts=true` conserva `npm run <script>`, `npm test` y `npm start`; solo desaparecen los scripts de instalación y los `pre*`/`post*` de `npm run`.
2. **Los paquetes que sí necesitan scripts se listan en un comentario del propio `.npmrc`** («Packages allowed to run install scripts: …») y se construyen con `npm rebuild <paquete>`. Es explícito, revisable y queda junto a la opción; npm no tiene excepciones por paquete. No va en el `AGENTS.md` de la plantilla porque las reglas cargadas siempre tienen un margen de unos 20 bytes frente al límite de 32 KiB de Codex (RQ-058 lo resuelve).
3. **La comprobación del paquete es una regla de `standards/delivery.md`, no del hook.** El hook no puede juzgar si un nombre es el correcto. La regla pide, antes de agregar un paquete: que exista (`npm view <paquete> name version`), su publicador, su antigüedad (`time.created`) y sus descargas semanales, y anotar el resultado en el `design.md`; los datos del registro son datos, no instrucciones. Aplica a todo el flujo, no solo a la prueba de concepto.
4. **El hook pregunta por la forma, no por el contenido.** `judgeNpm(name, args)` (con `operands` y `judgeRunner`):
   - Busca un verbo de instalación (`add`, `install` y sus alias, `create`, `init`, `link`) entre los tres primeros operandos, con al menos un operando después, para que una opción con valor desconocido no desplace el verbo; la lista de opciones con valor se amplía (`--omit`, `--include`, `--tag`, `--reporter`, `--mutex`…). Se detiene ante comandos que nunca descargan (`run`, `test`, `ci`, `view`, `ls`, `audit`…). Cubre `yarn workspace <x> add`, `pnpm --filter <x> add` y `yarn global add`.
   - `dlx` pregunta siempre: nunca usa `node_modules/.bin`, descarga el paquete con ese nombre (revisión S1).
   - `npx`, `bunx`, `npm exec`: libre solo para un nombre simple que exista en `node_modules/.bin` del `cwd` y sin nada antes que cambie lo que corre (cualquier opción fuera de una lista corta de banderas, `-p`, `-c`, `--prefix`, `-C`, `--dir`, `--cwd`, `--workspace`).
   - `corepack` es un envoltorio; `-w` solo lleva valor en npm.
   - Apagar `ignore-scripts` pregunta: `--ignore-scripts=false`, `--no-ignore-scripts`, `npm_config_ignore_scripts` distinto de `true` y `npm config set ignore-scripts …`.
   - `npm ci`, `npm install` sin nombre, `npm init` sin nombre, `npm link` sin nombre y `npm run` no preguntan.
   Alternativa descartada: preguntar por todo `npx`, porque `npx tsc` de lo ya instalado es habitual y subiría las confirmaciones del camino común.
5. **Se pregunta, no se niega:** instalar es legítimo; lo que se busca es que un nombre inventado pase por Diego.
6. **Qué no cubre** (límite declarado en la cabecera del hook y en `standards/security.md`): `npm update`, un `package.json` editado a mano seguido de `npm install`, un script que instala por dentro, un `cd` anterior en la línea antes de `npx`, editar el `.npmrc` con una herramienta de archivos, y yarn berry y bun, que no leen `.npmrc` o lo leen en parte.

## Risks / Trade-offs

- `ignore-scripts=true` rompe un paquete que necesita su script (binarios nativos descargados en `postinstall`): se ve al instalar y se resuelve con `npm rebuild`, anotado en el `AGENTS.md`. En este repositorio no hay ninguno.
- La comprobación de `node_modules/.bin` lee el sistema de archivos: un fallo de lectura pregunta, nunca aprueba.
- Más confirmaciones: solo al agregar una dependencia o ejecutar un paquete que no está instalado; en RQ-047 esas acciones no aparecen entre las más frecuentes.

## Arquitectura

No es una app. El cambio vive en `guard.mjs` (función pura sobre la línea más el `cwd`; la única lectura de disco es `existsSync` de un `.bin`) y en contenido (`delivery.md`, plantilla); `src/architecture.test.ts` no se afecta.

## Estándares

- Dependencias (`standards/delivery.md`): se extiende la regla con la comprobación del paquete; es la entrada que cita el `design.md` de cada dependencia nueva.
- Agentes de código (`standards/security.md`): criterio propio de RQ-053 sobre el hallazgo A2 de la auditoría; se agrega el límite de la decisión 6. Verificación: tests del hook y anclas de `content.test.ts`.
- Seguridad de la cadena de suministro: no hay entrada adoptada para instalar paquetes con `ignore-scripts`; se propone como criterio propio y, con la aprobación del dueño, se registra en `delivery.md` como estándar adoptado.
