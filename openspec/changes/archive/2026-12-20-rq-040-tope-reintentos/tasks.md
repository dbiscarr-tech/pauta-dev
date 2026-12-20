# Tasks

## 1. Regla y catálogo

- [x] 1.1 Test de anclas del tope en `src/content.test.ts`; se comprueba viéndolo en rojo
  - Evidencia: test «METODO.md and the catalog carry the retry cap», en rojo antes de la regla (`METODO.md keeps "**Retry cap**"`)
- [x] 1.2 Viñeta «Retry cap» y el caso en «Automatic mode» de `global/METODO.md`; se comprueba con el test de anclas
  - Evidencia: viñeta «Retry cap» y caso en «Automatic mode»; test de anclas en verde
- [x] 1.3 Entrada «Tope de reintentos» en `standards/delivery.md`; se comprueba con el test de anclas, que es su verificación
  - Evidencia: entrada en `standards/delivery.md`; test de anclas en verde

## 2. Cierre

- [x] 2.1 Tests de la lógica central y del comportamiento clave: cada escenario de la spec contrastado con su ancla
  - Evidencia: tope, cuenta por paso, «solo el dueño» y «no debilitar» tienen ancla; el modo automático avanza con lo independiente por su regla existente
- [x] 2.2 `npm run check` en verde
  - Evidencia: `lint`, `typecheck`, `test` (283 de 283) y `build` en verde
- [x] 2.3 `/revisar-cambio` (código y seguridad, porque cambia reglas) en contexto limpio
  - Evidencia: `review.md`: código (Sonnet) y dos pasadas de seguridad (Opus) en contexto limpio; 12 hallazgos, todos con decisión
- [x] 2.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
  - Evidencia: home desechable con `env -i`: `setup` escribe 42 archivos, `doctor` dice «Everything is up to date» y la regla queda instalada
- [x] 2.5 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --all --strict`: 23 de 23; change archivado
- [x] 2.6 RQ-040 en ✅ en `docs/REQUIREMENTS.md`
  - Evidencia: `docs/REQUIREMENTS.md`
- [x] 2.7 PR con `Closes #50` y CI en verde
  - Evidencia: PR #55, CI en verde
