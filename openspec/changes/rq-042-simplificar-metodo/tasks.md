# Tasks

## 1. Comparación

- [x] 1.1 Casos y resultados esperados de los dos brazos; se comprueba que están escritos antes de correr
  - Evidencia: 8 casos con su resultado esperado, commiteados en el laboratorio antes de correr (`rq-042/casos.py`)
- [x] 1.2 Aislamiento de cada brazo; se comprueba con una sesión que dice qué reglas cargó
  - Evidencia: con `--append-system-prompt-file`, cada brazo dice ver solo su regla («Retry cap» o «Stuck checks») y ningún `AGENTS.md`
- [x] 1.3 Corridas y resultado en `docs/evaluacion-simplificacion.md`; se comprueba con la tabla por caso y brazo
  - Evidencia: tabla en `docs/evaluacion-simplificacion.md`; 66 corridas sin errores, el corto no queda por debajo en ningún caso

## 2. Reglas

- [ ] 2.1 Anclas nuevas en `src/content.test.ts`; se comprueba viéndolas en rojo
- [ ] 2.2 Tres viñetas de `global/METODO.md`; se comprueba con el test de anclas
- [ ] 2.3 «Tope de reintentos» en `standards/delivery.md` (verificación: test de anclas) y la mención en `standards/method-orchestration.md`

## 3. Cierre

- [ ] 3.1 Tests del comportamiento clave: cada escenario de la spec con su ancla o su caso
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-042 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #58` y CI en verde
