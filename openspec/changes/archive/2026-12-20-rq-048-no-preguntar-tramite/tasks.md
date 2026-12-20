# Tasks

## 1. Regla y catálogo

- [x] 1.1 Test de anclas de la lista de lo que no se pregunta y de lo que sigue esperando en `src/content.test.ts`; se comprueba viéndolo en rojo
  - Evidencia: test «METODO.md and the catalog carry the routine-questions rule», en rojo antes de la regla (`METODO.md keeps "announces and does"`)
- [x] 1.2 Lista y reglas de cierre, opciones técnicas y solo lectura en «Do not ask for the rest» de `global/METODO.md`; se comprueba con el test de anclas
  - Evidencia: lista, cierre del turno, opciones técnicas y solo lectura en «Do not ask for the rest» de `global/METODO.md`; test de anclas en verde
- [x] 1.3 Entrada «Preguntas al dueño» en `standards/delivery.md`; se comprueba con el test de anclas, que es su verificación
  - Evidencia: entrada «Preguntas al dueño» en `standards/delivery.md`; test de anclas en verde (54 de 54 en `content.test.ts`)
- [x] 1.4 Ampliar RQ-047 (fila de `docs/REQUIREMENTS.md` e issue #68) con la medición de las preguntas de trámite
  - Evidencia: fila RQ-047 de `docs/REQUIREMENTS.md` ampliada y comentario en el issue #68

## 2. Cierre

- [x] 2.1 Tests de la lógica central y del comportamiento clave: cada escenario de la spec contrastado con su ancla
  - Evidencia: lista de trámite, rama fusionada y sin fusionar, esperas del método, texto externo como dato, cierre «sigo con X», solo lectura, opciones técnicas y «el hook sigue» tienen ancla en `content.test.ts`; «requerimiento terminado» («the merge is the owner's») queda en la misma viñeta
- [x] 2.2 `npm run check` en verde
  - Evidencia: `npm run check` en verde: lint, typecheck, test (286 de 286) y build
- [x] 2.3 `/revisar-cambio` (código y seguridad, porque cambia reglas) en contexto limpio
  - Evidencia: `review.md`: código (Sonnet) y seguridad (Opus) en contexto limpio e independientes, modo automático; 9 hallazgos, todos con decisión (7 corregidos de forma delegada; C1 y S1 por decisión del dueño, 2026-12-20); `npm run check` en verde tras las correcciones. Para caber en los 32 KiB de Codex se condensó el texto nuevo de `METODO.md`
- [x] 2.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
  - Evidencia: home desechable con `env -i`: `setup --agente claude-code` escribe 42 archivos, `doctor` dice «Everything is up to date» y la regla queda en el `CLAUDE.md` instalado
- [x] 2.5 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --strict` válido; change archivado en `openspec/changes/archive/2026-12-20-rq-048-no-preguntar-tramite`
- [x] 2.6 RQ-048 en ✅ en `docs/REQUIREMENTS.md`
  - Evidencia: fila RQ-048 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 2.7 PR con `Closes #70` y CI en verde
