# Tasks

## 1. Reglas

- [x] 1.1 Escribir en `standards/method-feedback.md` el orden de controles, la regla como último recurso, el caso con el que debe fallar y dónde va el issue · Evidencia: viñeta reescrita; anclas en el test
- [x] 1.2 Ajustar «Criterio que se repite» en `skills/revisar-cambio/SKILL.md` para que remita al anexo, y la línea de `docs/metodologia.md` · Evidencia: skill en 14.318 bytes (tope 14.336) y docs
- [x] 1.3 Anclas en `src/content.test.ts` · Evidencia: `npm run check`, 387 tests en verde

## 2. Comparación con casos

- [x] 2.1 Tabla de 5 a 10 casos (al menos uno donde no se propone nada), versión anterior contra la nueva, 3 corridas por caso, con el informe en el change · Evidencia: `evaluacion.md`, B cumple el umbral en los 6 casos

## 3. Cierre

- [x] 3.1 Tests de las reglas (tarea 1.3) · Evidencia: anclas de RQ-069 en `src/content.test.ts`
- [x] 3.2 `npm run check` en verde · Evidencia: 387 tests y build sin errores
- [x] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio · Evidencia: `review.md`, dos secciones sin filas pendientes
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable sin `CLAUDE_CONFIG_DIR` · Evidencia: home desechable, 55 archivos, `doctor` al día desde `d9d77ff`, anexo instalado
- [x] 3.5 `openspec validate --strict` y archivar el change · Evidencia: válido y archivado
- [x] 3.6 RQ-069 en ✅ en `docs/REQUIREMENTS.md` · Evidencia: fila en ✅
- [x] 3.7 PR con `Closes #122` y CI en verde · Evidencia: PR #130, `check` en verde
