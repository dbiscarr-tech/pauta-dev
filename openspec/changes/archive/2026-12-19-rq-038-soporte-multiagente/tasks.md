## 1. Relevamiento y guardia

- [x] 1.1 Comprobar en la documentación oficial de cada agente si tiene subagentes, elección de modelo, navegador y contexto limpio; anotar fuente y fecha en sus `notas`. Verifica: cada `agente.json` con fecha y fuentes. Evidencia: `notas` y `fuentes` de los seis adaptadores, documentación leída el 2026-12-19
- [x] 1.2 Test en `src/content.test.ts` que falla ante una ruta `~/.claude/` fuera de `standards/` y `products/` sin excepción declarada. Verifica: falla con el contenido actual. Evidencia: test «the installed content cites no Claude Code path…» en `src/content.test.ts`; falló con el contenido anterior (`standards/README.md`)

## 2. Contenido

- [x] 2.1 `global/` y `standards/`: referencias neutras, modelos equivalentes y alternativa a `/model`, `/clear`, `/compact` y autocompact. Verifica: tests de anclas y tamaño de las reglas. Evidencia: `npm run check` 277/277; reglas de 23.701 a menos de 24.201 bytes
- [x] 2.2 `skills/revisar-cambio`, `disenar-interfaz` y `auditar-normas`: alternativa o límite sin subagentes, navegador o sesiones. Verifica: tests de anclas. Evidencia: `npm run check` 277/277 (anclas de revisión e interfaz)
- [x] 2.3 Las demás skills y plantillas, incluido `openspec init` según los agentes usados. Verifica: el test de 1.2 pasa. Evidencia: test de 1.2 y del `AGENTS.md` de un proyecto nuevo en verde

## 3. Publicación del soporte

- [x] 3.1 Tabla por agente y capacidad en `README.md`, y lo no probado en `docs/verificacion.md`. Verifica: la tabla cubre los siete agentes y las cinco capacidades. Evidencia: tabla en `README.md` (siete agentes) y fila en `docs/verificacion.md`
- [x] 3.2 Cumplir «Reglas y skills para agentes de código»: aplicar la «Verificación» de su entrada en `standards/integrations.md`. Verifica: `npm run check`. Evidencia: test «every SKILL.md follows the Agent Skills specification» en verde; `npm run check` 277/277

## 4. Cierre

- [x] 4.1 Tests de la lógica central y del comportamiento clave. Evidencia: test de guardia en `src/content.test.ts`
- [x] 4.2 `npm run check` en verde. Evidencia: 277/277 y build
- [x] 4.3 `/revisar-cambio`: código y seguridad, con los hallazgos decididos. Evidencia: `review.md`, dos vueltas, sin hallazgos pendientes
- [x] 4.4 `ia_dev setup` y `doctor` en un home desechable, sin tocar la configuración real. Evidencia: `setup --yes` de los siete agentes con `HOME` en una carpeta temporal y `doctor` «Everything is up to date»
- [x] 4.5 `openspec validate --strict` y archivo del change. Evidencia: `openspec validate --all --strict` y este archivo
- [x] 4.6 RQ-038 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila en ✅
- [x] 4.7 PR con `Closes #44` y CI en verde. Evidencia: PR #45 con `check` en verde
