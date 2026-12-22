# Tasks

## 0. Antes de empezar

- [x] 0.1 RQ-053 (#91) fusionado y `main` traído a esta rama; si no, no se aplican las tareas 1.x (ambos cambios editan `guard.mjs`)
  - Evidencia: #91 fusionado (RQ-053) y `main` traído a esta rama sin conflictos; `judgeNpm` está presente en `guard.mjs`

## 1. Hook

- [x] 1.1 Tests en rojo en `src/claude-permissions.test.ts`: cada forma de los dos requisitos nuevos pregunta (`$(echo git) push`, `G=git; $G push`, `eval`, `xargs git`, `bash -c`, `git -c alias.p=push`, `git reset --hard`, `git clean -fdx`, `git branch -D`, `npm publish`), y siguen sin preguntar `echo $HOME`, `echo "eval x"`, `ls | xargs echo`, `bash script.sh`, `git reset HEAD f`, `git clean -n`, `git branch -d` y `git branch`; los casos de «deny» y de WORK_PUSH no cambian
  - Evidencia: los casos nuevos fallaron antes del cambio (`$(echo git) push origin main` daba «none»; 1 de 6 tests en rojo): 29 casos «ask» y 21 «none» nuevos
- [x] 1.2 `judge` y `judgeGit` de `guard.mjs` según las decisiones 2 a 6; los tests de 1.1 en verde y los existentes intactos (hay casos de «none» con `git -c user.name=x`)
  - Evidencia: `judge` separado en `judge` y `judgeProgram`, `program()` devuelve `wrappers` y `hidden`, y `judgeGit` cubre `-c alias.*`, `reset --hard`, `clean` y `branch -D`; `npm publish` pregunta en `judgeNpm`; `node --test src/claude-permissions.test.ts` en verde (6 de 6) y los casos anteriores intactos

## 2. Reglas

- [x] 2.1 `standards/security.md` («Agentes de código»): modo de permisos admitido, el límite del hook y la corrección de la frase de la excepción de push; también la cabecera de `guard.mjs`; anclas en `src/content.test.ts`; el tamaño de las reglas cargadas no crece (`METODO.md` no se toca)
  - Evidencia: viñeta «Modo de permisos» en «Agentes de código» de `standards/security.md` y la frase de RQ-052 corregida («no pregunta… la decide el modo de permisos»), también en la cabecera de `guard.mjs`; test «the permission mode and the limits of the hook are declared» en verde; `METODO.md` sin tocar (25 566 bytes)

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave
  - Evidencia: cada escenario del delta tiene su caso: 29 «ask» y 21 «none» nuevos en `claude-permissions.test.ts` y el ancla de `content.test.ts`
- [x] 3.2 `npm run check` en verde
  - Evidencia: `npm run check` en verde: lint, typecheck, test (291 de 291) y build
- [x] 3.3 `/revisar-cambio` (código y seguridad, porque cambia permisos de agentes) en contexto limpio
  - Evidencia: `review.md`: código (Sonnet) y seguridad (Opus) en contexto limpio e independientes; 6 hallazgos de código (C1 con la opción A del dueño, C2, C5 y C6 delegados, C3 y C4 sin cambio) y 9 de seguridad (S1 a S9 como propuestos), todos con decisión de Diego (2026-12-21); `check` en verde (292 de 292) tras las correcciones
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable con `env -i`, y el hook instalado se prueba con una línea que debe preguntar y una que no
  - Evidencia: home desechable con `env -i`: `setup --agente claude-code --yes` y `doctor` («Everything is up to date»); el `guard.mjs` instalado niega `git -c alias.x=y push --force origin main` y pregunta con `git reset --hard`, `git clean -fdx`, `git branch -D main`, `npm publish`, `eval`, `xargs git push`, `bash -c`; no pregunta con `$HOME/bin/foo`, `git clean -n`, `git branch -d`, `bash script.sh`, el push encadenado de RQ-052 ni `npm ci`
- [x] 3.5 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --strict` válido; change archivado en `openspec/changes/archive/2026-12-21-rq-054-hook-mas-estricto`
- [x] 3.6 RQ-054 en ✅ en `docs/REQUIREMENTS.md`
  - Evidencia: fila RQ-054 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #85` y CI en verde
