## 1. Catálogo

- [x] 1.1 Test de anclas de la entrada en `src/content.test.ts`
  - Evidencia: test «the behavior evaluation entry keeps its anchors», en rojo antes de escribir la entrada
- [x] 1.2 Escribir la entrada en `standards/integrations.md`
  - Evidencia: `standards/integrations.md`; `npm run check` 282 de 282

## 2. Piloto

- [x] 2.1 Preparar los 8 repositorios de caso, sin datos reales, antes de la primera corrida
  - Evidencia: `make.py` del laboratorio; tests de los casos 1, 7 y 8 en verde
- [x] 2.2 Correr 3 veces cada caso en los dos brazos y calificar con evidencia
  - Evidencia: 48 respuestas guardadas; `piloto.md`
- [x] 2.3 Escribir `docs/evaluacion-comportamiento.md` y guardar los datos crudos en `lab-orquestacion`
  - Evidencia: `docs/evaluacion-comportamiento.md` y `comportamiento/` del laboratorio
- [x] 2.4 Llevar a Diego el resultado: adoptar, ajustar o descartar la entrada
  - Evidencia: Diego aprobó ajustarla y dejarla en evaluación (2026-12-20)

## 3. Verificación de los estándares

- [x] 3.1 Entrada de evaluación: la tabla y su informe (modelo, fecha, aciertos por caso y por versión) están en el change
  - Evidencia: `piloto.md`
- [x] 3.2 Skills y reglas: la entrada no depende de una función de un solo agente
  - Evidencia: la entrada dice «subagente o sesión nueva»

## 4. Cierre

- [x] 4.1 Tests de la lógica central y del comportamiento clave
  - Evidencia: `src/content.test.ts`, anclas de la entrada
- [x] 4.2 `npm run check` en verde
  - Evidencia: `npm run check` 282 de 282
- [x] 4.3 `/revisar-cambio` (código y seguridad)
  - Evidencia: `review.md`: código con Sonnet y seguridad con Opus; 8 hallazgos, ninguno pendiente
- [x] 4.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
  - Evidencia: `env -i HOME=<desechable>`: `setup` instala la entrada y `doctor` no informa diferencias
- [x] 4.5 `openspec validate --strict` y archivar el change
  - Evidencia: validación sin fallos; spec `behavior-evaluation` con su Purpose
- [x] 4.6 RQ-039 en ✅
  - Evidencia: `docs/REQUIREMENTS.md`
- [x] 4.7 PR con `Closes #42` y CI en verde
  - Evidencia: PR #49, CI en verde
