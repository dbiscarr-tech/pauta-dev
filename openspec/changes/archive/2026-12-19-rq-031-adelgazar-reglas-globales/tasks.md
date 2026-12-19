# Tasks

## 1. Mover el contenido

- [x] 1.1 Crear `standards/method-change-types.md` con la tabla y las reglas de DEV, texto literal; dejar en `METODO.md` los tipos, la declaración, el valor por defecto, la condición de lectura y la regla si no se puede leer. Mover sus anclas en `src/content.test.ts`. Evidencia: tests «names the change types and says when to read their annex» y «never skips a security review».
- [x] 1.2 Crear `standards/method-orchestration.md` con el procedimiento del modo orquestador, texto literal; dejar en `METODO.md` cuándo usar el modo, las reglas de los encargos (sintetizadas), la condición y la regla si no se puede leer. Mover sus anclas. Evidencia: test «the orchestration annex carries the procedure…»; las reglas de los encargos se quedaron en `METODO.md`, fundidas en «Assignments» (`design.md`).
- [x] 1.3 Quitar las repeticiones de `global/CLAUDE.md`. Evidencia: el paréntesis de hallazgos se quitó y se restauró por S1; `CLAUDE.md` queda igual que en `main`.
- [x] 1.4 Actualizar `standards/README.md`, el índice «Before X, read Y», `README.md` y las referencias a «Change types» en skills y plantillas. Evidencia: `standards/README.md`, `README.md`, `/revisar-cambio` y `/auditar-normas`; las plantillas siguen válidas porque nombran la sección, que existe; el índice suma «Orchestrator mode».
- [x] 1.5 Tests: los dos archivos sin datos personales ni `@import`, los límites de seguridad siguen en `METODO.md`, y el tamaño antes y después queda en la evidencia. Evidencia: test «the method annexes carry no personal data…»; `npm run check` 276/276; reglas instaladas 25.995 → 23.701 bytes.

## 2. Verificar estándares

- [x] 2.1 `integrations.md`: una sola fuente, sin sintaxis propia de un agente y sin texto duplicado entre el método y los archivos. Evidencia: tests «no @imports» y «carry no personal data»; el texto movido está en un solo archivo.
- [x] 2.2 `security.md`: comparar el diff frase por frase; ningún límite salió de las reglas que siempre se cargan. Evidencia: comparación frase por frase con `main`; los límites que habían salido volvieron a `METODO.md` (`design.md`, `review.md` S2).

## 3. Definición de terminado

- [x] 3.1 Tests de la lógica central (tarea 1.5). Evidencia: tarea 1.5.
- [x] 3.2 `npm run check` en verde. Evidencia: `npm run check` 276/276, build incluido.
- [x] 3.3 `/revisar-cambio`: código y seguridad, en contexto limpio. Evidencia: `review.md`: código 7 hallazgos corregidos (delegados); seguridad independiente, S1 y S2 corregidos por decisión del dueño.
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable (con `CLAUDE_CONFIG_DIR` desechable); y dos sesiones de prueba con esas reglas (change de infraestructura y encargo a un subagente) donde se ve que el agente lee el archivo y cumple la regla. Evidencia: `setup` y `doctor` al día en un home desechable; sesiones sin interfaz con solo las reglas de la rama (`--setting-sources project`), tabla en `design.md`. En los 2 encargos fuera del modo orquestador, con las reglas cargadas, faltaron el plazo y el aviso de inicio.
- [x] 3.5 `openspec validate --strict` y archivar el change. Evidencia: `openspec validate --all --strict` 18/18 y change archivado.
- [x] 3.6 RQ-031 a ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila de `docs/REQUIREMENTS.md`.
- [x] 3.7 PR con `Closes #23` y CI en verde. Evidencia: PR #38, check en verde.
