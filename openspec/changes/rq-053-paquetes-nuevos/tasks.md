# Tasks

## 1. Hook

- [x] 1.1 Tests en rojo en `src/claude-permissions.test.ts`: cada forma de instalar por nombre (`npm install|i|add`, `pnpm add`, `yarn add`, con opciones y envoltorios) pregunta; `npx`, `pnpm dlx`, `yarn dlx` y `npm exec` de un paquete no instalado preguntan; `npm ci`, `npm install` sin nombre, `yarn install` y `npx tsc` con `tsc` en `node_modules/.bin` (en un directorio temporal pasado como `cwd`) no preguntan
  - Evidencia: los casos nuevos fallaron antes del cambio (`npm install zod` daba «none» y se esperaba «ask»; 2 de 6 tests en rojo): 34 casos «ask», 13 «none» y un test aparte con `cwd` temporal para `node_modules/.bin`
- [x] 1.2 `judgeNpm` en `agentes/claude-code/permisos/hooks/guard.mjs` según la decisión 4 y el `cwd` del JSON; tests de 1.1 en verde y los existentes intactos
  - Evidencia: `judgeNpm`, `judgeRunner` y `operands` en `guard.mjs`, con `cwd` del JSON; `node --test src/claude-permissions.test.ts` en verde (6 de 6); los casos anteriores sin cambios

## 2. Contenido

- [ ] 2.1 `.npmrc` con `ignore-scripts=true` en este repositorio; `npm ci` y `npm run check` siguen en verde
- [ ] 2.2 `skills/nuevo-proyecto/plantillas/npmrc`, su paso en `skills/nuevo-proyecto/SKILL.md` y la línea sobre paquetes con scripts en `plantillas/AGENTS.md`; test de anclas en `src/content.test.ts`
- [ ] 2.3 Regla de comprobación del paquete en «Dependencias» de `standards/delivery.md` y el límite de la decisión 6 en `standards/security.md` y en la cabecera del hook; test de anclas; el tamaño de las reglas cargadas no crece (`METODO.md` no se toca)

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad, porque cambia permisos de agentes y dependencias) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable con `env -i`, y el hook instalado se prueba con una línea que debe preguntar y una que no
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-053 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #84` y CI en verde
