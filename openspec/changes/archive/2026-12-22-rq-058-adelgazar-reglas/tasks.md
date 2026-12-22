# Tasks

## 1. Inventario y línea base

- [x] 1.1 Escribir `inventario.md`: cada regla de `METODO.md` en `main`, con su destino (núcleo, anexo o reducida); se verifica que cubre todas las secciones y viñetas · evidencia: `inventario.md`
- [x] 1.2 Anotar en `docs/evaluacion-comportamiento.md` la línea base con el método de RQ-047 (contexto por turno y bytes cargados); se verifica con las cifras y su forma de obtenerlas · evidencia: sección «Tamaño de las reglas cargadas»

## 2. Mover y acortar

- [x] 2.1 Crear `standards/method-delegation.md` y `method-proof-of-concept.md`, dejar sus límites y condiciones en el núcleo y mover sus anclas; `npm test` verde · evidencia: `npm run check` verde; anexos `method-delegation.md` y `method-proof-of-concept.md`
- [x] 2.2 Crear `method-session.md` y `method-feedback.md` del mismo modo; `npm test` verde · evidencia: `npm run check` verde; anexos `method-session.md` y `method-feedback.md`
- [x] 2.3 Reducir «Principles», «Before changing code» y las viñetas largas restantes; `npm test` verde · evidencia: `METODO.md` 25 324 → 15 333 bytes; 348 tests verdes
- [x] 2.4 Agregar los tests de tamaño (núcleo ≤ 16 384; suma ≤ 28 672), de rutas del índice que existen y de anexos sin datos personales; `npm test` verde y fallan al inflar el archivo · evidencia: tests «METODO.md stays under 15 KiB…» y «…leave 4 KiB under the 32 KiB…»; el primero falló con 15 444 bytes durante el trabajo
- [x] 2.5 Actualizar `standards/README.md`, `README.md` y las referencias a secciones movidas en skills y estándares; se verifica con `grep` de los nombres de sección · evidencia: `grep` de nombres de sección; referencias en `security.md`, `delivery.md` y `standards/README.md`
- [x] 2.6 Crear la fila e issue del requerimiento que medirá el efecto después de instalar; se verifica con el enlace en `docs/REQUIREMENTS.md` · evidencia: RQ-059, issue #96

## 3. Definición de terminado

- [x] 3.1 Tests de la lógica central y del comportamiento clave (2.4 y las anclas) · evidencia: tests de tamaño, anexos y anclas
- [x] 3.2 `npm run check` verde · evidencia: 348 tests y build
- [x] 3.3 `/revisar-cambio`: código y seguridad, con `inventario.md`; hallazgos con la decisión del dueño · evidencia: `review.md`: 15 hallazgos, todos resueltos
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR` heredado; los anexos quedan instalados con sus rutas · evidencia: `setup` y `doctor` en un home nuevo: al día, con los siete anexos y sus rutas
- [x] 3.5 `openspec validate --all --strict` y change archivado · evidencia: change archivado en este PR; `openspec validate --all --strict`
- [x] 3.6 RQ-058 en ✅ en `docs/REQUIREMENTS.md` · evidencia: fila de RQ-058 en ✅
- [x] 3.7 PR con `Closes #89` y CI verde; el merge es de Diego · evidencia: PR #97 con el CI en verde
