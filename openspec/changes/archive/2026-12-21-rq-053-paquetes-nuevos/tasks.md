# Tasks

## 1. Hook

- [x] 1.1 Tests en rojo en `src/claude-permissions.test.ts`: cada forma de instalar por nombre (`npm install|i|add`, `pnpm add`, `yarn add`, con opciones y envoltorios) pregunta; `npx`, `pnpm dlx`, `yarn dlx` y `npm exec` de un paquete no instalado preguntan; `npm ci`, `npm install` sin nombre, `yarn install` y `npx tsc` con `tsc` en `node_modules/.bin` (en un directorio temporal pasado como `cwd`) no preguntan
  - Evidencia: los casos nuevos fallaron antes del cambio (`npm install zod` daba «none» y se esperaba «ask»; 2 de 6 tests en rojo): 34 casos «ask», 13 «none» y un test aparte con `cwd` temporal para `node_modules/.bin`
- [x] 1.2 `judgeNpm` en `agentes/claude-code/permisos/hooks/guard.mjs` según la decisión 4 y el `cwd` del JSON; tests de 1.1 en verde y los existentes intactos
  - Evidencia: `judgeNpm`, `judgeRunner` y `operands` en `guard.mjs`, con `cwd` del JSON; `node --test src/claude-permissions.test.ts` en verde (6 de 6); los casos anteriores sin cambios

## 2. Contenido

- [x] 2.1 `.npmrc` con `ignore-scripts=true` en este repositorio; `npm ci` y `npm run check` siguen en verde
  - Evidencia: `.npmrc` con `ignore-scripts=true` en la raíz; `npm ci` (0 vulnerabilidades) y `npm run check` en verde
- [x] 2.2 `skills/nuevo-proyecto/plantillas/npmrc`, su paso en `skills/nuevo-proyecto/SKILL.md` y la lista de paquetes con scripts en el comentario del `.npmrc`; test de anclas en `src/content.test.ts`
  - Evidencia: `plantillas/npmrc`, paso en `skills/nuevo-proyecto/SKILL.md` y la lista de paquetes con scripts en el comentario del `.npmrc` (no en `AGENTS.md`: el margen de 32 KiB era de unos 20 bytes); test «projects install packages without running their install scripts» en verde
- [x] 2.3 Regla de comprobación del paquete en «Dependencias» de `standards/delivery.md` y el límite de la decisión 6 en `standards/security.md` y en la cabecera del hook; test de anclas; el tamaño de las reglas cargadas no crece (`METODO.md` no se toca)
  - Evidencia: viñeta de comprobación en «Dependencias» de `standards/delivery.md`, entrada «Paquetes nuevos» en `standards/security.md` y el límite en la cabecera del hook; test «a new package is checked before it is added» en verde; `METODO.md` sin tocar

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave
  - Evidencia: cada escenario de los dos deltas tiene su caso o ancla: `claude-permissions.test.ts` (34 «ask», 13 «none» y el test con `cwd`) y `content.test.ts`
- [x] 3.2 `npm run check` en verde
  - Evidencia: `npm run check` en verde: lint, typecheck, test (289 de 289) y build
- [x] 3.3 `/revisar-cambio` (código y seguridad, porque cambia permisos de agentes y dependencias) en contexto limpio
  - Evidencia: `review.md`: código (Sonnet) y seguridad (Opus) en contexto limpio e independientes; 7 hallazgos de código (C3 delegado, C2 con S2, C1 y C4 en S7 y S3, C5 a C7 Info) y 8 de seguridad, todos con decisión (Diego, 2026-12-21: S1 a S8 como propuestos, opción A en S2); `check` en verde (290 de 290) tras las correcciones
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable con `env -i`, y el hook instalado se prueba con una línea que debe preguntar y una que no
  - Evidencia: home desechable con `env -i`: `setup --agente claude-code --yes` escribe 43 archivos y `doctor` dice «Everything is up to date»; el `guard.mjs` instalado pregunta con `npm install zod`, `npm --tag latest install evil-pkg`, `pnpm dlx tsc`, `npm ci --ignore-scripts=false` y `npx cowsay hola`; no pregunta con `npm ci`, `npm install` ni `npx tsc` instalado; el push encadenado de RQ-052 sigue sin preguntar y `push --force` se niega
- [x] 3.5 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --strict` válido; change archivado en `openspec/changes/archive/2026-12-21-rq-053-paquetes-nuevos`
- [x] 3.6 RQ-053 en ✅ en `docs/REQUIREMENTS.md`
  - Evidencia: fila RQ-053 en ✅ en `docs/REQUIREMENTS.md`, tras fusionar #90 que la trajo a `main`
- [ ] 3.7 PR con `Closes #84` y CI en verde
