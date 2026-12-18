# Tasks

## 1. Detección

- [x] 1.1 `skills/nuevo-proyecto/plantillas/check-deprecations.mjs`: funciones puras (parsear el log de `npm ci`, clasificar directa o transitiva, leer `.deprecations-allow` con su vencimiento) y su test con líneas reales de los logs de `app-kit` y `app-a`.
  - Evidencia: `check-deprecations.mjs` y `check-deprecations.test.mjs` (7 tests, fixtures reales); `npm test` ahora incluye `skills/**/*.test.mjs` y corre con `--throw-deprecation`; `eslint.config.mjs` desactiva solo las reglas con tipos para `skills/**/*.mjs`; `npm run check` exit 0 con 128 tests. Implementó subagente Sonnet 5.5; verificado por la sesión leyendo el diff.
- [x] 1.2 El mismo script: modo `--log` (CI: falla por directas, reporta transitivas con quién las trae en `$GITHUB_STEP_SUMMARY`) y modo local (consulta `npm view … deprecated` solo por las directas; sin red avisa y no falla), con tests de las dos salidas y del código de salida.
  - Evidencia: `check-deprecations.mjs` (`main` y `realDeps`) y 17 tests nuevos (145 en total, `npm run check` exit 0). Ejecutado de verdad: con el log real de `app-a` marca `eslint@9.39.5` como directa (exit 1) y atribuye las transitivas («traído por exceljs»); en modo local sobre ese proyecto (23 s) detecta lo mismo y `git status` queda igual; sobre `ia_dev` imprime «Sin avisos de deprecación.» (exit 0). Implementó subagente Sonnet 5.5; verificado por la sesión leyendo el diff y ejecutándolo.
- [x] 1.3 Aplicar a `ia_dev`: `@typescript-eslint/no-deprecated` en `eslint.config.mjs`, `--throw-deprecation` en el script `test`, y el paso en `.github/workflows/ci.yml` y en la plantilla `plantillas/ci.yml`.
  - Evidencia: `eslint.config.mjs` (`no-deprecated` en error; con `parse` de `node:url` falla con «`parse` is deprecated», y el repo queda limpio), `package.json` (`--throw-deprecation`, de 1.1), `.github/workflows/ci.yml` y `plantillas/ci.yml` (instala con `tee npm-ci.log` y corre el script; `npm-ci.log` en ambos `.gitignore`). Los dos pasos del CI reproducidos en local: exit 0 y «Sin avisos de deprecación.». Implementó Sonnet 5.5 (sesión; configuración chica).

## 2. Reglas y documentación

- [x] 2.1 `standards/delivery.md`: entrada «Avisos de deprecación»; `global/CLAUDE.md` («Gate de calidad»); `skills/revisar-cambio/SKILL.md`; `skills/nuevo-proyecto/SKILL.md` (copiar el script y el paso del CI).
  - Evidencia: `standards/delivery.md` («Avisos de deprecación» y la viñeta de «Dependencias»), `global/CLAUDE.md` («Gate de calidad»), `skills/revisar-cambio/SKILL.md` (criterio de deprecaciones) y `skills/nuevo-proyecto/SKILL.md` (copia el script). Implementó Sonnet 5.5 (sesión).
- [x] 2.2 `docs/metodologia.md` y `GUIA.md`.
  - Evidencia: `docs/metodologia.md` («Gate de calidad») y la tabla de herramientas de `GUIA.md`. Implementó Sonnet 5.5 (sesión).

## 3. Cierre

- [x] 3.0 Tests: anclas de «Avisos de deprecación» en `src/content.test.ts`, y que el script de la plantilla se pruebe en `npm test`.
  - Evidencia: anclas en `src/content.test.ts`; cambiando «### Avisos de deprecación» en una copia de `delivery.md` el test falla. El test del script corre en `npm test` (`skills/**/*.test.mjs`, 24 tests).
- [x] 3.1 `npm run check` en verde (con `--throw-deprecation` y `no-deprecated`).
  - Evidencia: `npm run check` exit 0 (145 tests).
- [x] 3.2 `/revisar-cambio` por un agente o modelo distinto del que implementó; registrar en `review.md`.
  - Evidencia: `review.md` (subagente Opus 5.5, independiente; implementaron subagentes Sonnet 5.5 en 1.1 y 1.2 y la sesión Sonnet en 1.3 y 2.x): 10 hallazgos de código (2 Medios, 4 Bajos, 4 Info) y la revisión de seguridad sin hallazgos; C1 y C3 a C9 delegados y corregidos, C2 y C10 por decisión de Diego; `npm run check` exit 0 con 155 tests.
- [x] 3.3 Probar el script sobre un log real con avisos (el de `app-kit`) y sobre `ia_dev` (sin avisos), y en modo local sobre un proyecto con una dependencia directa deprecada; comprobar los códigos de salida.
  - Evidencia: con el log real de `app-a` (`eslint@9.39.5` directa) exit 1; con el de `app-kit` (solo transitivas) exit 0; sobre `ia_dev` exit 0; con una excepción vigente en `.deprecations-allow` exit 0 y la lista; modo local sobre `app-a` exit 1 (23 s). `git status` de ambos proyectos idéntico antes y después.
- [x] 3.4 `openspec validate --all --strict` y archivar el change en el mismo PR.
  - Evidencia: `openspec validate --all --strict` en verde; change archivado.
- [x] 3.5 RQ-008 en ✅ en `docs/REQUIREMENTS.md`.
  - Evidencia: RQ-008 en ✅ en `docs/REQUIREMENTS.md`.
- [ ] 3.6 PR con `Closes #69` y CI en verde.
