# Tasks

## 1. Regla y catálogo

- [ ] 1.1 Test de anclas de la lista de lo que no se pregunta y de lo que sigue esperando en `src/content.test.ts`; se comprueba viéndolo en rojo
- [ ] 1.2 Lista y reglas de cierre, opciones técnicas y solo lectura en «Do not ask for the rest» de `global/METODO.md`; se comprueba con el test de anclas
- [ ] 1.3 Entrada «Preguntas al dueño» en `standards/delivery.md`; se comprueba con el test de anclas, que es su verificación
- [ ] 1.4 Ampliar RQ-047 (fila de `docs/REQUIREMENTS.md` e issue #68) con la medición de las preguntas de trámite

## 2. Cierre

- [ ] 2.1 Tests de la lógica central y del comportamiento clave: cada escenario de la spec contrastado con su ancla
- [ ] 2.2 `npm run check` en verde
- [ ] 2.3 `/revisar-cambio` (código y seguridad, porque cambia reglas) en contexto limpio
- [ ] 2.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 2.5 `openspec validate --strict` y archivar el change
- [ ] 2.6 RQ-048 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 2.7 PR con `Closes #70` y CI en verde
