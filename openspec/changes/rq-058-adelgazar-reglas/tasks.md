# Tasks

## 1. Inventario y línea base

- [ ] 1.1 Escribir `inventario.md`: cada regla de `METODO.md` en `main`, con su destino (núcleo, anexo o reducida); se verifica que cubre todas las secciones y viñetas
- [ ] 1.2 Anotar en `docs/evaluacion-comportamiento.md` la línea base con el método de RQ-047 (contexto por turno y bytes cargados); se verifica con las cifras y su forma de obtenerlas

## 2. Mover y acortar

- [ ] 2.1 Crear `standards/method-delegation.md` y `method-proof-of-concept.md`, dejar sus límites y condiciones en el núcleo y mover sus anclas; `npm test` verde
- [ ] 2.2 Crear `method-session.md` y `method-feedback.md` del mismo modo; `npm test` verde
- [ ] 2.3 Reducir «Principles», «Before changing code» y las viñetas largas restantes; `npm test` verde
- [ ] 2.4 Agregar los tests de tamaño (núcleo ≤ 15 360; suma ≤ 28 672), de rutas del índice que existen y de anexos sin datos personales; `npm test` verde y fallan al inflar el archivo
- [ ] 2.5 Actualizar `standards/README.md`, `README.md` y las referencias a secciones movidas en skills y estándares; se verifica con `grep` de los nombres de sección
- [ ] 2.6 Crear la fila e issue del requerimiento que medirá el efecto después de instalar; se verifica con el enlace en `docs/REQUIREMENTS.md`

## 3. Definición de terminado

- [ ] 3.1 Tests de la lógica central y del comportamiento clave (2.4 y las anclas)
- [ ] 3.2 `npm run check` verde
- [ ] 3.3 `/revisar-cambio`: código y seguridad, con `inventario.md`; hallazgos con la decisión del dueño
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR` heredado; los anexos quedan instalados con sus rutas
- [ ] 3.5 `openspec validate --all --strict` y change archivado
- [ ] 3.6 RQ-058 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #89` y CI verde; el merge es de Diego
