## 1. Medición

- [x] 1.1 `isFixed` en `src/domain/metrics.ts`, usado por `reviewMetrics`, con test en `src/domain/metrics.test.ts`. Evidencia: test «a decision in bold, or the owner's decision followed by Corregido, counts as fixed» (cuenta 4 formas reales y rechaza «Pendiente», «Se deja como está», «Pendiente (antes Corregido)» y «Resuelto»). Implementó: Sonnet 5.5 (sesión).
- [x] 1.2 `readReviewsFromRef` y `readMergedReviews` en `src/infrastructure/reviews.ts`, con aviso `fromDisk` en `src/medir.ts` y tests con un repositorio git temporal. Evidencia: tests «readMergedReviews measures origin/main…», «falls back to the folder on disk…» y «warns when the reviews came from the folder on disk…»; el primero crea un git temporal con un change en `origin/main` y otro solo en una rama, y solo mide el primero. Implementó: Sonnet 5.5 (sesión).
- [x] 1.3 Documentar las dos reglas en `docs/metodologia.md`. Evidencia: párrafo de la sección «Measurement» de `docs/metodologia.md` con el origen `origin/main`, la ausencia de `git fetch`, el respaldo en disco y la regla de «corregido». Implementó: Sonnet 5.5 (sesión).

## 2. Cierre (Definición de terminado)

- [x] 2.1 Tests de la lógica central y del comportamiento clave: las tareas 1.1 y 1.2. Evidencia: 4 tests nuevos de `readMergedReviews` (origin/main, respaldo en disco, subcarpeta, árbol ilegible), 1 de `isFixed` y 1 de `medir`; `npm test` 246 de 246.
- [x] 2.2 `npm run check` en verde. Evidencia: `npm run check` con salida 0 (246 tests).
- [x] 2.3 Revisión con `/revisar-cambio` por otro modelo, con `review.md` y las decisiones de Diego. Evidencia: `review.md` (código: 4 hallazgos, 3 Baja y 1 Info; revisó Opus 5.5, implementó Sonnet 5.5); C1, C2 y C4 corregidos como delegados; C3 «Se deja como está» por decisión de Diego (opción A, 2026-12-17); `npm run check` con salida 0 (246 tests).
- [x] 2.4 Probar `medir` contra este repositorio y contra un proyecto con decisiones en negrita (solo lectura). Evidencia: en `ia_dev`, 33 revisiones, 94 % corregidos de 132 hallazgos (con `main` era 92 %). En `proyecto-infra` (con 25 decisiones en negrita): con el código de `main` 59 revisiones y 61 % de 261 hallazgos; con el nuevo, desde `origin/main`, 62 revisiones y 69 % de 271, más un aviso por un `review.md` ilegible (`rq-060-abrir-ingress-prod`, fila de encabezado repetida con «Severidad»), que antes tampoco se leía bien; no se corrigió porque es del otro proyecto. La subida mezcla las dos correcciones (origen y negrita). Ninguna ejecución escribió archivos.
- [x] 2.5 `openspec validate --strict` y archivar el change en el mismo PR. Evidencia: `openspec archive` (+2 requirements en `methodology-metrics`) y `openspec validate --all --strict` sin errores.
- [x] 2.6 RQ-014 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila actualizada en este commit.
- [x] 2.7 PR con `Closes #88` y el CI en verde. Evidencia: PR #123, job `check` aprobado.
