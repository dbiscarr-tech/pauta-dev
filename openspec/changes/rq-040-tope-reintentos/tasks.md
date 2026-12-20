# Tasks

## 1. Regla y catálogo

- [ ] 1.1 Test de anclas del tope en `src/content.test.ts`; se comprueba viéndolo en rojo
- [ ] 1.2 Viñeta «Retry cap» y el caso en «Automatic mode» de `global/METODO.md`; se comprueba con el test de anclas
- [ ] 1.3 Entrada «Tope de reintentos» en `standards/delivery.md`; se comprueba con el test de anclas, que es su verificación

## 2. Cierre

- [ ] 2.1 Tests de la lógica central y del comportamiento clave: cada escenario de la spec contrastado con su ancla
- [ ] 2.2 `npm run check` en verde
- [ ] 2.3 `/revisar-cambio` (código y seguridad, porque cambia reglas) en contexto limpio
- [ ] 2.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 2.5 `openspec validate --strict` y archivar el change
- [ ] 2.6 RQ-040 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 2.7 PR con `Closes #50` y CI en verde
