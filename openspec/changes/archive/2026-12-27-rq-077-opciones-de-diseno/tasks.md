## 1. Prueba

- [x] 1.1 Escribir los 3 problemas sin la solución, preparar las copias y los scripts · evidencia: `lab-orquestacion/rq-077/casos.py` y `correr.py`; copias en `49814df^`, `261f0f4^` y `e4f51a9^`
- [x] 1.2 Correr las 30 generaciones y las 6 del juez (tope 20 USD) · evidencia: 30 generaciones y 6 juicios, 4,04 USD
- [x] 1.3 Escribir `docs/evaluacion-opciones-diseno.md` con el resultado según los criterios · evidencia: `docs/evaluacion-opciones-diseno.md`; sin skill; regla o nada, por decidir

## 2. Regla o skill (según el resultado; se detalla y aprueba antes)

- [x] 2.1 Definir qué se agrega y dónde, o que no se agrega nada · evidencia: no se agrega nada (decisión del dueño, 2026-12-27)

## 3. Definición de terminado

- [x] 3.1 Tests de la conducta clave, si hay regla o skill · evidencia: no aplica: no hay regla, skill ni código
- [x] 3.2 `npm run check` en verde · evidencia: 400 pasan, 0 fallan
- [x] 3.3 `/revisar-cambio`, según la tabla de riesgo · evidencia: `review.md`: código, 1 bajo corregido; la tabla de riesgo no pide seguridad
- [x] 3.4 `setup` y `doctor` en un `HOME` desechable, si cambia lo instalado · evidencia: no aplica: no cambia lo instalado
- [x] 3.5 `openspec validate --strict` y archivar · evidencia: `openspec validate --all --strict`; archivado en este commit
- [x] 3.6 RQ-077 ✅ en `docs/REQUIREMENTS.md` · evidencia: fila en ✅
- [x] 3.7 PR con `Closes #138` y CI en verde; el merge es de Diego · evidencia: PR #143 con el CI en verde
