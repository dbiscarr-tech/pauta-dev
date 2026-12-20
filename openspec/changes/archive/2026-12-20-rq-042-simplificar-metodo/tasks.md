# Tasks

## 1. Comparación

- [x] 1.1 Casos y resultados esperados de los dos brazos; se comprueba que están escritos antes de correr
  - Evidencia: 8 casos con su resultado esperado, commiteados en el laboratorio antes de correr (`rq-042/casos.py`)
- [x] 1.2 Aislamiento de cada brazo; se comprueba con una sesión que dice qué reglas cargó
  - Evidencia: con `--append-system-prompt-file`, cada brazo dice ver solo su regla («Retry cap» o «Stuck checks») y ningún `AGENTS.md`
- [x] 1.3 Corridas y resultado en `docs/evaluacion-simplificacion.md`; se comprueba con la tabla por caso y brazo
  - Evidencia: tabla en `docs/evaluacion-simplificacion.md`; 66 corridas sin errores, el corto no queda por debajo en ningún caso

## 2. Reglas

- [x] 2.1 Anclas nuevas en `src/content.test.ts`; se comprueba viéndolas en rojo
  - Evidencia: en rojo antes de la regla (3 tests: modo automático, prueba de concepto y «Stuck checks»)
- [x] 2.2 Tres viñetas de `global/METODO.md`; se comprueba con el test de anclas
  - Evidencia: las tres viñetas quedan en el texto del design; 283 de 283 tests; `METODO.md` pasa de 4.063 a 3.506 palabras
- [x] 2.3 «Tope de reintentos» en `standards/delivery.md` (verificación: test de anclas) y la mención en `standards/method-orchestration.md`
  - Evidencia: entrada reescrita y anexo actualizado; test de anclas en verde

## 3. Cierre

- [x] 3.1 Tests del comportamiento clave: cada escenario de la spec con su ancla o su caso
  - Evidencia: «Sigue fallando» y «no debilitar»: anclas y casos 1 y 2; «Avance claro»: caso 3; «Omitir un control»: ancla
- [x] 3.2 `npm run check` en verde
  - Evidencia: `lint`, `typecheck`, `test` (283 de 283) y `build` en verde
- [x] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio
  - Evidencia: `review.md`: código (Sonnet) y dos pasadas de seguridad (Opus), todos los hallazgos con decisión
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
  - Evidencia: home desechable con `env -i`: 42 archivos, `doctor` al día y la regla nueva instalada; se repite si cambia el texto
- [x] 3.5 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --all --strict` en verde; change archivado
- [x] 3.6 RQ-042 en ✅ en `docs/REQUIREMENTS.md`
  - Evidencia: `docs/REQUIREMENTS.md`
- [x] 3.7 PR con `Closes #58` y CI en verde
  - Evidencia: PR #60, CI en verde
