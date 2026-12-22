# Revisiones de RQ-053

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** subagente `pauta-revisor` (modelo que respondió: `claude-sonnet-5-5`), 2026-12-21, sobre `main...3d176d7`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), según los `Co-Authored-By` de los commits.
- **Alcance:** `guard.mjs`, `.npmrc` y su plantilla, `standards/delivery.md` y `security.md`, tests, los dos deltas, design y tasks. Probó unas 120 líneas contra el hook y corrió los tests de contenido y permisos (62 de 62).
- **Resultado:** 4 hallazgos Bajos y 3 Info. Los escenarios de los dos deltas se cumplen y ninguna regla anterior del hook cambia. C1 y C4 son el mismo defecto que S7 y S3, y se conservan en la revisión de seguridad.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `standards/delivery.md:7` dice que los paquetes con scripts se listan en el `AGENTS.md`; el design, la spec y el `.npmrc` dicen que en el `.npmrc`. | Baja | delegable | Ver S7 (misma fila de seguridad, severidad Baja). |
| C2 · `guard.mjs:247` (`NPM_OPTIONS_WITH_VALUE`): opciones de npm con valor separado que faltan (`--omit`, `--include`, `--tag`, `--install-strategy`, `--save-prefix`, `--before`, `--reporter`) cuentan su valor como nombre. Escenario: `npm install --omit dev` pregunta aunque no hay paquete (falso positivo en el camino común); `--omit=dev` no. | Baja | delegable | Pendiente: va junto con S2, porque el arreglo de S2 cambia qué se pregunta y hay que elegir entre preguntar de más o de menos. |
| C3 · `guard.mjs:247`: `-w` figura como opción con valor, pero en pnpm significa raíz del workspace y no lleva valor. Escenario: `pnpm add -w zod` daba «none» (falso negativo en el caso habitual de un monorepo pnpm). | Baja | delegable | Corregido (delegado): `operands(args, manager)` solo trata `-w` como opción con valor en `npm`; dos casos nuevos («ask»: `pnpm add -w zod` y `pnpm -w add zod`); `npm run check` en verde. |
| C4 · `yarn workspace web add zod`, `npm create vite`, `npm init vite` y `pnpm create vite` dan «none»; no están declarados como límite. | Baja | delegable | Ver S3 (misma fila de seguridad). |
| C5 · `guard.mjs:268`: `args.indexOf(subcommand)` busca la primera aparición de la palabra; un valor de opción que repite el subcomando corta mal, y solo a favor de preguntar. | Info | delegable | Se deja como está: caso artificial que falla del lado seguro. |
| C6 · Tests: faltan casos para opciones con valor separado, `pnpm -w`, `create`/`init` y `npm exec --yes -- <nombre>` instalado. | Info | delegable | Se deja como está: `pnpm -w` ya tiene sus casos (C3); el resto depende de las decisiones de S2 y S3. |
| C7 · `npx` mira solo `<cwd>/node_modules/.bin`: desde un subdirectorio o en un monorepo, `npx tsc` pregunta aunque esté instalado en el padre. | Info | delegable | Se deja como está: comportamiento documentado, falla del lado seguro. |

- **Descartados:** regresiones de git, gh, rm, find, claude y `WORK_PUSH` (la suite existente pasa sin cambios); `npm ci`, `npm run`, `npm test`, `npm view`, `npm ls`, `npm audit`, `npm pack`, `npm rebuild`, `npm update` y `npm uninstall` no preguntan, como se pretendía; nombres con ruta (`../tsc`, `@scope/tsc`, `tsc@next`) preguntan y no hay recorrido de rutas; `.npmrc` no rompe `npm ci` ni `npm run check`, y no entra en el paquete publicado (`files`).
- **Verificación de las correcciones:** `npm run check` en verde (289 de 289).

## 2. Revisión de seguridad

- **Quién:** subagente `pauta-revisor` (modelo que respondió: `claude-opus-5-5`), 2026-12-21, sobre `main...3d176d7`.
- **Independiente:** sí (contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), según los `Co-Authored-By` de los commits.
- **Alcance:** diff completo, `guard.mjs` entero, tests nuevos, los dos deltas, design, proposal y los cambios de `delivery.md` y `security.md`. Probó 32 líneas contra el hook con un `cwd` falso que tenía `node_modules/.bin/{tsc,eslint}`, sin ejecutar npm.
- **Resultado:** 8 hallazgos, 3 Medios, 4 Bajos y 1 Info (S8, plausible). Ninguna regla anterior se debilita. Todos esperan al dueño.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `guard.mjs:262-275` y `claude-permissions.test.ts:290`. `pnpm dlx` y `yarn dlx` quedan libres si el nombre está en `.bin`, pero `dlx` nunca usa `node_modules/.bin`: descarga del registro el paquete con ese nombre, y el binario `tsc` viene de `typescript` mientras existe un paquete `tsc` distinto. Escenario: con `tsc` en `.bin`, `pnpm dlx tsc` → «none». Propuesta: `dlx` pregunta siempre y el test pasa a «ask». | Media | espera al dueño | Pendiente |
| S2 · `guard.mjs:247` y `253-261`. Una opción con valor fuera de la lista desplaza el subcomando o el nombre. Escenarios, todos «none»: `npm --tag latest install evil-pkg`, `npm --omit dev i evil-pkg`, `yarn --mutex network add evil-pkg`, `pnpm --reporter silent add evil-pkg` y `npx --tag tsc evil-pkg` (el hook mira `tsc`, npm ejecuta `evil-pkg`). Propuesta A: ampliar la lista de opciones con valor (cubre también C2) **y** preguntar si cualquier operando es un verbo de instalación seguido de un nombre, y para `npx` si hay una opción desconocida antes del nombre. Propuesta B: solo ampliar la lista. | Media | espera al dueño | Pendiente |
| S3 · `guard.mjs:248` y `judgeNpm`. Faltan subcomandos que instalan o ejecutan por nombre, todos «none»: `npm init vite`, `npm create vite`, `npm innit vite`, `pnpm|yarn|bun create vite`, `yarn workspace web add zod`, y alias de install (`npm instal`, `insta`, `isnt`, `isnta`, `isntal`; `bun a`, plausible). Es el caso de un nombre inventado al crear un proyecto. Propuesta: cubrirlos (`create`, `init` con nombre —`npm init` sin nombre no pregunta—, `yarn workspace <x> add` y los alias). | Media | espera al dueño | Pendiente |
| S4 · `guard.mjs:266`. `npx`, `npm exec` y `bunx` miran `.bin` del `cwd` del JSON, no del directorio donde corre el comando. Escenarios «none»: `cd /tmp && npx tsc` y `npx --prefix /tmp tsc` (descargan el paquete `tsc` del registro). Propuesta: preguntar con `--prefix`, `-C`, `--dir` o `--cwd` en la orden, y declarar el límite del `cd` previo. | Baja | espera al dueño | Pendiente |
| S5 · `guard.mjs:162` y `314`. `corepack <pm> …` esconde el gestor: `corepack pnpm add evil` → «none». Propuesta: agregar `corepack` a los envoltorios. | Baja | espera al dueño | Pendiente |
| S6 · `.npmrc:4`, la plantilla y `security.md`. `ignore-scripts=true` se puede desactivar sin pregunta: `npm_config_ignore_scripts=false npm ci`, `npm ci --ignore-scripts=false` y `npm i --ignore-scripts=false` → «none» (`npm ci` es libre por diseño y reactiva los `postinstall` de todo el lockfile); editar `.npmrc` con Edit o Write tampoco pasa por el hook. Límites sin declarar: yarn berry no lee `.npmrc` (usa `enableScripts` de `.yarnrc.yml`) y bun lo lee en parte. Propuesta: el hook pregunta ante `--ignore-scripts=false`, `--no-ignore-scripts` y `npm_config_ignore_scripts`, y `security.md` declara esos límites. | Baja | espera al dueño | Pendiente |
| S7 · `standards/delivery.md:7` contradice al design (decisión 2), a la spec y al `.npmrc`: dice que los paquetes con scripts se listan en el `AGENTS.md`, y los otros dicen que en el `.npmrc`. Es el mismo defecto que C1; se conserva esta fila con la severidad más alta de las dos. Propuesta: cambiar «`AGENTS.md`» por «`.npmrc`» en la viñeta. | Baja | espera al dueño | Pendiente |
| S8 · `npm link <pkg>` da «none» en el hook; en npm moderno puede instalar del registro si el paquete no está enlazado (plausible, no verificado contra la versión instalada). Propuesta: preguntar ante `link` con nombre. | Info (plausible) | espera al dueño | Pendiente |

- **Descartados:** un nombre en `.bin` que es enlace simbólico a otro destino o un archivo creado antes (ejecuta algo local y no descarga del registro; si se crea en la misma línea, el archivo no existe cuando el hook mira y pregunta); nombres con `..`, `.`, `/` o `@scope` (la expresión `^\w[\w.-]*$` los manda a preguntar, sin recorrido de rutas); `cwd` ausente o que no es texto (pregunta; lo pone Claude Code, no el agente); opciones cortas combinadas con `-p` (`npx -yp x y`); instalación desde url, git, tarball o ruta, y `--` (preguntan); `npm install-test evil` (pregunta); `npm update`, `sh -c`, `eval`, `xargs` y scripts que instalan por dentro (límites ya declarados que el diff no empeora); la regla de `delivery.md` con `npm view` (solo lee, y dice que los datos del registro son datos); `npm run` y los `pre*`/`post*` (declarado en el design, `package.json` no los usa).
