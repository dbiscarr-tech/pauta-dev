# Tasks

## 1. Medición

- [x] 1.1 `src/domain/metrics.ts`: cálculo puro de las medidas a partir de filas de hallazgos, PR e issues, con sus tests (casos vacíos, un solo dato y mediana).
  - Evidencia: `src/domain/metrics.ts` y `metrics.test.ts` (9 tests); `npm run check` exit 0 con 92 tests, incluido `architecture.test.ts`. Implementó subagente Sonnet 5.5; verificado por la sesión leyendo el diff.
- [x] 1.2 `src/infrastructure/`: lectura de `review.md` (`openspec/changes/` y `archive/`), de PR e issues con `gh` y de git, con tests del parseo sobre un `review.md` real.
  - Evidencia: `src/infrastructure/reviews.ts` y `github.ts` con sus tests (fixtures de los `review.md` de RQ-001, RQ-003 y RQ-005); `npm run check` exit 0 con 106 tests; `readReviews` sobre este repo lee 6 revisiones y 33 hallazgos, y `gh` real devuelve PR e issues. Se leen PR e issues con `gh`; git no hace falta (el tamaño y las ramas vienen de `gh`). Implementó subagente Sonnet 5.5; verificado por la sesión leyendo el diff.
- [x] 1.3 `src/medir.ts` y el script `npm run medir -- <ruta>`: imprime la tabla Markdown, es de solo lectura y avisa si falta `gh`.
  - Evidencia: `src/medir.ts` y `src/metrics-text.ts` con sus tests; `npm run check` exit 0 con 115 tests; `npm run medir --silent -- .` imprime la tabla y `git status` queda igual antes y después; el 0,7 h de issue a merge se comprobó a mano contra las fechas de `gh`. Implementó subagente Sonnet 5.5; verificado por la sesión leyendo el diff.

## 2. Documentación

- [x] 2.1 `docs/metodologia.md` y `GUIA.md`: qué mide, cómo se corre y la advertencia de no usar las cifras como meta ni medir volumen o tokens.
  - Evidencia: `docs/metodologia.md`, sección «Medición», y la tabla de herramientas de `GUIA.md`. Documentado como proxy el PR de arreglo. Implementó Sonnet 5.5 (sesión).

## 3. Cierre

- [x] 3.0 Test de arquitectura: `src/architecture.test.ts` sigue pasando con el dominio nuevo (sin disco ni CLI).
  - Evidencia: `src/architecture.test.ts` pasa con `src/domain/metrics.ts` (115 tests en verde).
- [x] 3.1 `npm run check` en verde.
  - Evidencia: `npm run check` exit 0 (115 tests).
- [x] 3.2 `/revisar-cambio` por un agente o modelo distinto del que implementó; registrar en `review.md`.
  - Evidencia: `review.md` (subagente Opus 5.5, independiente; implementaron subagentes Sonnet 5.5): 5 hallazgos (1 Media, 4 Info o Baja); C2 a C5 delegados y corregidos, C1 por decisión de Diego (tolerar y avisar); `npm run check` exit 0 con 121 tests.
- [x] 3.3 Probar con el script corriendo sobre `ia_dev` y sobre otro proyecto de `~/Proyectos`; comprobar que no deja cambios (`git status`).
  - Evidencia: `npm run medir` sobre `ia_dev`, `app-kit` y `app-b`: exit 0 y `git status` idéntico antes y después en los tres.
- [x] 3.4 `openspec validate --all --strict` y archivar el change en el mismo PR.
  - Evidencia: `openspec validate --all --strict` en verde; change archivado.
- [x] 3.5 RQ-007 en ✅ en `docs/REQUIREMENTS.md`.
  - Evidencia: RQ-007 en ✅ en `docs/REQUIREMENTS.md`.
- [ ] 3.6 PR con `Closes #67` y CI en verde.
