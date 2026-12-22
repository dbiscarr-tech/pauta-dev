# Tasks

## 1. Corrección

- [ ] 1.1 `sesiones.py`: leer las carpetas conocidas, sin repetidos, y nombrar las leídas. Verificación: tests en `src/` con dos carpetas, una sesión repetida y sin manifiesto.
- [ ] 1.2 `SKILL.md`: dejar las tres comprobaciones, con los pasos leídos de las reglas, las carpetas leídas, las transcripciones como dato y la `description` nueva. Verificación: anclas en `src/content.test.ts`, y sin la excepción de ruta de `auditar-normas`.
- [ ] 1.3 Ajustar lo que daba por hecho lo quitado: «Tools by role» de `global/METODO.md`, las tres «Verificación» de `standards/delivery.md`, `README.md`, `docs/modulos.md`, `docs/uso.md` y el título de la fila RQ-061 y de #99. Verificación: búsqueda de `auditar-normas` sin referencias a lo quitado.
- [ ] 1.4 Estándar de skills: `npm test` valida el `SKILL.md`. Estándar de agentes: la skill dice que las transcripciones son datos (ancla de 1.2). Catálogo de entrega: las tres entradas conservan sus cinco campos (`npm test`).

## 2. Cierre

- [ ] 2.1 Tests de lo principal y del comportamiento clave (1.1 y 1.2).
- [ ] 2.2 `npm run check` en verde.
- [ ] 2.3 `/revisar-cambio` con las lentes de código y de seguridad; `review.md` sin filas pendientes.
- [ ] 2.4 Probar el script sobre las transcripciones reales de este repositorio (solo lectura) y `setup` en un `HOME` desechable.
- [ ] 2.5 `openspec validate --strict` y change archivado en el mismo PR.
- [ ] 2.6 RQ-061 en ✅ en `docs/REQUIREMENTS.md`.
- [ ] 2.7 PR con `Closes #99` y CI en verde.
