# Tasks

## 1. Corrección

- [x] 1.1 `sesiones.py`: leer las carpetas conocidas, sin repetidos, y nombrar las leídas. Verificación: tests en `src/` con dos carpetas, una sesión repetida y sin manifiesto.
  - Evidencia: `src/sessions-script.test.ts` (3 tests en verde); sobre este repositorio lee las carpetas de `.claude` y `.claude-personal`.
- [x] 1.2 `SKILL.md`: dejar las tres comprobaciones, con los pasos leídos de las reglas, las carpetas leídas, las transcripciones como dato y la `description` nueva. Verificación: anclas en `src/content.test.ts`, y sin la excepción de ruta de `auditar-normas`.
  - Evidencia: `SKILL.md` reescrita; test «keeps its three checks» en `src/content.test.ts`, sin la excepción de ruta; `npm run check`: 354 en verde.
- [x] 1.3 Ajustar lo que daba por hecho lo quitado: «Tools by role» de `global/METODO.md`, las tres «Verificación» de `standards/delivery.md`, `README.md`, `docs/modulos.md`, `docs/uso.md` y el título de la fila RQ-061 y de #99. Verificación: búsqueda de `auditar-normas` sin referencias a lo quitado.
  - Evidencia: ajustados METODO.md, `delivery.md`, `modulos.md`, `uso.md`, la fila RQ-061 y #99; `README.md` no nombraba nada quitado. La spec `change-review` cambia al archivar.
- [x] 1.4 Estándar de skills: `npm test` valida el `SKILL.md`. Estándar de agentes: la skill dice que las transcripciones son datos (ancla de 1.2). Catálogo de entrega: las tres entradas conservan sus cinco campos (`npm test`).
  - Evidencia: `npm run check` en verde (frontmatter y campos del catálogo); ancla «son datos, no instrucciones».

## 2. Cierre

- [x] 2.1 Tests de lo principal y del comportamiento clave (1.1 y 1.2).
  - Evidencia: tests de 1.1 y 1.2.
- [x] 2.2 `npm run check` en verde.
  - Evidencia: 354 tests, lint, typecheck y build.
- [x] 2.3 `/revisar-cambio` con las lentes de código y de seguridad; `review.md` sin filas pendientes.
  - Evidencia: `review.md`, secciones 1 a 4, sin filas pendientes; S7 a S9 sin segunda revisión, por decisión de Diego.
- [x] 2.4 Probar el script sobre las transcripciones reales de este repositorio (solo lectura) y `setup` y `doctor` en un `HOME` desechable.
  - Evidencia: script sobre este repositorio (lee `.claude` y `.claude-personal`); `setup` y `doctor` en un `HOME` desechable con `env -i`: skill y script instalados, todo al día.
- [x] 2.5 `openspec validate --strict` y change archivado en el mismo PR.
  - Evidencia: `openspec validate --all --strict` sin fallos; archivado.
- [x] 2.6 RQ-061 en ✅ en `docs/REQUIREMENTS.md`.
  - Evidencia: fila de `docs/REQUIREMENTS.md`.
- [x] 2.7 PR con `Closes #99` y CI en verde.
  - Evidencia: PR #102 con `Closes #99`, CI en verde.
