## 1. Descubrimiento

- [x] 1.1 Cuatro preguntas y la línea de aprobación en `plantillas/00-descubrimiento.md`, con su test de anclas. Verifica: `npm run check`. Evidencia: test «a new project's discovery asks for scope and risk…»
- [x] 1.2 Regla de la aprobación en `plantillas/AGENTS.md` y en `skills/nuevo-proyecto/SKILL.md`, con su test. Verifica: `npm run check`. Evidencia: el mismo test (plantilla `AGENTS.md` y `SKILL.md`)

## 2. Primer uso

- [x] 2.1 Tarea de primer uso en `skills/disenar-interfaz/SKILL.md` y en la entrada de `standards/ui.md`, con su test. Verifica: `npm run check`. Evidencia: test «/disenar-interfaz measures a first-use task»
- [x] 2.2 Cumplir «Reglas y skills para agentes de código». Verifica: el test de `SKILL.md` pasa. Evidencia: test «every SKILL.md follows the Agent Skills specification» en verde

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave. Evidencia: los dos tests nuevos
- [x] 3.2 `npm run check` en verde. Evidencia: `npm run check` en verde
- [x] 3.3 `/revisar-cambio`: código y seguridad, con los hallazgos decididos. Evidencia: `review.md`, sin hallazgos pendientes
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable. Evidencia: `setup --yes` de los siete agentes en un home temporal y `doctor` al día
- [x] 3.5 `openspec validate --strict` y archivo del change. Evidencia: `openspec validate --all --strict` y este archivo
- [x] 3.6 RQ-036 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila en ✅
- [x] 3.7 PR con `Closes #40` y CI en verde. Evidencia: PR #46 con `check` en verde
