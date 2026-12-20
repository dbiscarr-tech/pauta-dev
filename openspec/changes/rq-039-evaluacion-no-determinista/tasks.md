## 1. Catálogo

- [x] 1.1 Test de anclas de la entrada en `src/content.test.ts`
  - Evidencia: test «the behavior evaluation entry keeps its anchors», en rojo antes de escribir la entrada
- [x] 1.2 Escribir la entrada en `standards/integrations.md`
  - Evidencia: `standards/integrations.md`; `npm run check` 282 de 282

## 2. Piloto

- [ ] 2.1 Preparar los 8 repositorios de caso, sin datos reales, antes de la primera corrida
- [ ] 2.2 Correr 3 veces cada caso en los dos brazos y calificar con evidencia
- [ ] 2.3 Escribir `docs/evaluacion-comportamiento.md` y guardar los datos crudos en `lab-orquestacion`
- [ ] 2.4 Llevar a Diego el resultado: adoptar, ajustar o descartar la entrada

## 3. Verificación de los estándares

- [ ] 3.1 Entrada de evaluación: la tabla y su informe (modelo, fecha, aciertos por caso y por versión) están en el change
- [ ] 3.2 Skills y reglas: la entrada no depende de una función de un solo agente

## 4. Cierre

- [ ] 4.1 Tests de la lógica central y del comportamiento clave
- [ ] 4.2 `npm run check` en verde
- [ ] 4.3 `/revisar-cambio` (código y seguridad)
- [ ] 4.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 4.5 `openspec validate --strict` y archivar el change
- [ ] 4.6 RQ-039 en ✅
- [ ] 4.7 PR con `Closes #42` y CI en verde
