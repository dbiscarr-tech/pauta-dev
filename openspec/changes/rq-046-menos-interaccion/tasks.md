# Tasks

## 1. Regla y catálogo

- [ ] 1.1 Test de anclas de la regla y del aviso en `src/content.test.ts`; se comprueba viéndolo en rojo
- [ ] 1.2 Viñeta «One action per command» y el aviso de sesión larga (en «Model») de `global/METODO.md`; se comprueba con el test de anclas
- [ ] 1.3 Entrada «Un comando por acción» en «Agentes de código» de `standards/security.md`; se comprueba con el test de anclas, que es su verificación

## 2. Medición

- [ ] 2.1 Repetir el análisis de transcripciones sobre un día de trabajo con la regla instalada y anotar la comparación en `docs/evaluacion-comportamiento.md` · verifies: owner en un día de trabajo, ⏸ hasta el resultado
- [ ] 2.2 Si siguen las confirmaciones por push, abrir un requerimiento aparte para ampliar el hook

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave: cada escenario de la spec contrastado con su ancla
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad, porque cambia reglas) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-046 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #67` y CI en verde
