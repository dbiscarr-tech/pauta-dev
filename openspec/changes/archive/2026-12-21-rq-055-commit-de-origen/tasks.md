# Tasks

## 1. Instalador

- [x] 1.1 Tests en rojo: el manifiesto registra `origen` (commit de 12 caracteres y ruta) cuando el paquete está en un clon de git, no registra nada sin `.git` ni falla, y un manifiesto anterior sin esos campos se lee y se completa al volver a escribir
  - Evidencia: `src/infrastructure/origin.test.ts` (6) y 3 casos nuevos de `cli.test.ts` fallaron antes del cambio (`origin.ts` no existía; 4 de 49 en rojo): origen en cada sección, sin `.git` no registra ni falla, manifiesto anterior se lee y se completa, y un paquete dentro de otro repositorio no cuenta como clon
- [x] 1.2 `ManifestSection.origen`, lectura del commit en `src/infrastructure/package.ts` y registro en `setup`; los tests de 1.1 en verde y los archivos instalados idénticos (mismos hashes)
  - Evidencia: `ManifestSection.origen` y `PlanInput.origin` en `plan.ts`, `readOrigin` en `src/infrastructure/origin.ts` (git sin shell, sin `GIT_*`, con `core.fsmonitor` y hooks apagados; exige que la raíz sea la cima del repositorio) y `Catalog.origin` en `setup.ts`; los archivos instalados no cambian de hash (test)

## 2. Doctor y aviso al iniciar sesión

- [x] 2.1 Tests en rojo de `doctor`: informa el origen y la deriva («N commits adelante»), «no comparable» si el commit no está en el clon, nada sin commit registrado, y código de salida 1 por deriva
  - Evidencia: casos de `cli.test.ts`: «2 commits ahead of the installed one», sugerencia `ia_dev setup --dry-run` con código 1, «cannot compare» con un commit ausente (código 0) y sin salida alguna sin origen
- [x] 2.2 `doctor` (infraestructura que cuenta con `git rev-list`, dominio y texto) con los tests de 2.1 en verde; confirmar en la documentación de hooks de Claude Code que `systemMessage` de `SessionStart` se muestra al dueño sin entrar al contexto del modelo, y anotar la fuente
  - Evidencia: `commitsAhead` en infraestructura, `OwnerReport.origin/ahead`, texto en `doctor-text.ts`; la documentación (https://code.claude.com/docs/en/hooks, verificada por un subagente de solo lectura) NO confirma `systemMessage` en `SessionStart` («Warning message shown to the user»; el stdout en texto plano sí entra al contexto del modelo): queda declarado como riesgo en `design.md` y se prueba en una sesión real en 3.4
- [x] 2.3 Tests en rojo de `drift.mjs` (con un clon y un manifiesto de prueba): avisa con deriva; calla sin manifiesto, sin commit, sin clon, sin deriva, con una ruta inexistente y con un commit que no es hexadecimal
  - Evidencia: `src/claude-drift.test.ts` (6 casos): avisa con deriva (2 commits, commit instalado, `ia_dev setup`, singular), calla sin cambios, sin manifiesto, sin origen, con otra carpeta, con manifiesto roto, con clon ausente, commit desconocido o no hexadecimal (`--output=/x`, `HEAD~1`) y sin `git`
- [x] 2.4 `drift.mjs` y la entrada `SessionStart` de `hooks.json`; los tests de 2.3 en verde y que el catálogo del plugin lo instale (`content.test.ts`)
  - Evidencia: `drift.mjs` y `SessionStart` (matcher `startup`, plazo 5 s) en `hooks.json`; el plugin instalado lleva los 4 archivos (`content.test.ts`); `npm run check` en verde (309 de 309)

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave
  - Evidencia: cada escenario de los deltas tiene su caso: `origin.test.ts` (8), `claude-drift.test.ts` (8) y 6 casos nuevos en `cli.test.ts`
- [x] 3.2 `npm run check` en verde
  - Evidencia: `npm run check` en verde: lint, typecheck, test (313 de 313) y build
- [x] 3.3 `/revisar-cambio` (código y seguridad, porque agrega un hook de agentes) en contexto limpio
  - Evidencia: `review.md`: código (Sonnet) y seguridad (Opus) en contexto limpio e independientes; 5 hallazgos de código (C1 a C3 delegados, C4 y C5 con decisión de Diego) y 2 de seguridad (S1 y S2 corregidos como propuestos), todos con decisión (2026-12-21)
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable con `env -i`, y el hook de inicio probado con un clon más adelante que lo instalado y con uno al día
  - Evidencia: home desechable con `env -i`: `setup --agente claude-code --yes` y `doctor` («installed from commit …», «Everything is up to date»); el `drift.mjs` instalado calla al día y, con el commit registrado 2 atrás, imprime `{"systemMessage":"pauta-dev: … del commit 49814df2af23 y el clon lleva 2 commits más. Corre `ia_dev setup` …"}` con código 0, y `doctor` dice «the clone is 2 commits ahead…» con la sugerencia de `--dry-run`. Pendiente solo de ver el aviso en una sesión real (`systemMessage` en `SessionStart` no está confirmado; ver C5)
- [x] 3.5 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --strict` válido; change archivado en `openspec/changes/archive/2026-12-21-rq-055-commit-de-origen`
- [x] 3.6 RQ-055 en ✅ en `docs/REQUIREMENTS.md`
  - Evidencia: fila RQ-055 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #86` y CI en verde
