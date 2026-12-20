# Tasks

## 1. Medir la línea actual

- [x] 1.1 Los tres casos (duplicado sembrado, control, parecidas por razones distintas) y su umbral escritos en `design.md` y en un repositorio temporal inventado, antes de correr nada
  - Evidencia: tres repositorios inventados con `git` en el scratchpad de la sesión (`eval44b/caso1..3`, rama `feat/cambio` contra `main`: 34, 16 y 16 líneas); la copia de la skill actual en `eval44b/skill-actual/SKILL.md`; el umbral está en `design.md` y se fijó antes de correr
- [ ] 1.2 3 corridas por caso contra la skill actual, en subagentes de solo lectura con contexto limpio; resultados en `docs/evaluacion-comportamiento.md`
- [ ] 1.3 Decisión: si el caso 1 pasa con la línea actual (2 de 3), **parar**: RQ-044 en ❌ con el resultado, sin editar la skill y avisando al dueño; si falla, seguir

## 2. Criterio, solo si 1.3 lo pide

- [ ] 2.1 Test de anclas del criterio en `src/content.test.ts`, visto en rojo
- [ ] 2.2 Reemplazar la línea «código repetido…» de `skills/revisar-cambio/SKILL.md` por el criterio con método
- [ ] 2.3 Entrada «Duplicación en el diff» en `standards/delivery.md`
- [ ] 2.4 Las mismas corridas contra la skill modificada: pasa el umbral en los tres casos; si no, no se adopta y se avisa al dueño

## 3. Cierre

- [ ] 3.1 Tests: cada escenario de la spec con su caso de evaluación
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad, porque cambia una skill) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-044 en ✅ (o ❌ si se descartó) en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #63` y `Closes #53`, y CI en verde
