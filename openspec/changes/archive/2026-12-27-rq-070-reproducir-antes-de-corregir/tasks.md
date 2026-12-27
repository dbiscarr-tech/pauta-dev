# Tasks

## 1. Reglas

- [x] 1.1 Escribir las dos reglas en «Before changing code» de `global/METODO.md` y quitar el texto de la tabla de la propuesta · Evidencia: `METODO.md` en 16.383 de 16.384 bytes
- [x] 1.2 Anclas en `src/content.test.ts` · Evidencia: `npm run check`, 388 tests en verde

## 2. Comparación con casos

- [x] 2.1 De 5 a 10 casos (al menos uno donde no aplica), versión anterior contra la nueva, 3 corridas por caso, con el informe en el change · Evidencia: `evaluacion.md`, B cumple el umbral en los 7 casos

## 3. Cierre

- [x] 3.1 Tests de las reglas (tarea 1.2) · Evidencia: ancla de RQ-070 en `src/content.test.ts`
- [x] 3.2 `npm run check` en verde · Evidencia: 388 tests y build sin errores
- [x] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio · Evidencia: `review.md`, 5 hallazgos sin filas pendientes
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable sin `CLAUDE_CONFIG_DIR` · Evidencia: home desechable, 55 archivos, `doctor` al día desde `27ef307`
- [x] 3.5 `openspec validate --strict` y archivar el change · Evidencia: válido y archivado
- [x] 3.6 RQ-070 en ✅ en `docs/REQUIREMENTS.md` · Evidencia: fila en ✅
- [x] 3.7 PR con `Closes #123` y CI en verde · Evidencia: PR #131, `check` en verde
