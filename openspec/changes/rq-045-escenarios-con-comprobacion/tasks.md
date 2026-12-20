# Tasks

## 1. Medir

- [x] 1.1 Elegir 6 changes archivados de tipos distintos y anotar sus escenarios; fijar la definición de «comprobación identificable» y los umbrales (ya en `design.md`) antes de calificar
  - Evidencia: muestra de 6 changes archivados con 74 escenarios (`rq-001-instalador-multiagente` 27, `rq-003-delegacion-y-revision-independiente` 15, `rq-008-avisos-deprecacion` 4, `rq-029-permisos-claude-code` 8, `rq-034-menos-confirmaciones` 10, `rq-037-prueba-de-concepto` 10); definición de «comprobación identificable» y umbral (90 %) ya escritos en `design.md` antes de calificar. Se califica contra el estado actual de `main`; un escenario que un change posterior cambió se marca obsoleto y sale del denominador. Se registra aparte si el `tasks.md` del change nombra la comprobación
- [x] 1.2 Cobertura hoy: un subagente de solo lectura por change califica cada escenario; segunda mirada de la sesión sobre 5 escenarios; resultado en `docs/evaluacion-comportamiento.md`
  - Evidencia: 6 subagentes de solo lectura (Sonnet 5.5): 73 escenarios, 70 calificados, 63 con comprobación (90,0 %) tras corregir un error de un calificador en la segunda mirada de 5 escenarios; resultado en `docs/evaluacion-comportamiento.md`, sección «Cada escenario con su comprobación»
- [x] 1.3 Detección: repositorio temporal con el caso 1 (un escenario sin comprobación) y el caso 2 (control), 3 corridas por caso de la lente de código actual
  - Evidencia: repositorios inventados `eval45/caso1` y `caso2` en el scratchpad; 6 corridas de la lente de código actual: caso 1, 3 de 3 señalan el escenario sin test; caso 2 (control), 3 de 3 sin hallazgo de escenario sin comprobación
- [x] 1.4 Decisión: si hay una brecha (cobertura menor de 90 % **y** detección menor de 2 de 3), seguir; si no, **parar**: RQ-045 en ❌ con el resultado, sin editar reglas y avisando al dueño; si solo una de las dos falla, preguntar al dueño con los datos
  - Evidencia: cobertura en el umbral (90,0 %) y detección 3 de 3: no hay brecha en ninguna de las dos mediciones; se para sin editar reglas, a la espera de la decisión del dueño

## 2. Regla, solo si 1.4 lo pide

- [ ] 2.1 Repetir los casos con (B) evidencia por escenario y con (D) `/opsx:verify`; adoptar la más barata que pase el umbral, o avisar al dueño si ninguna lo pasa
- [ ] 2.2 Test de anclas de la regla en `src/content.test.ts`, visto en rojo
- [ ] 2.3 Regla en `skills/revisar-cambio/SKILL.md` y `openspec/config.yaml` (o activar el flujo de OpenSpec)
- [ ] 2.4 Entrada «Cada escenario con su comprobación» en `standards/delivery.md`

## 3. Cierre

- [ ] 3.1 Tests: cada escenario de la spec con su caso de evaluación
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código; y seguridad si cambia una skill o una regla) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 3.5 `openspec validate --strict` y archivar el change (si se descarta, retirarlo sin aplicar como en RQ-044)
- [ ] 3.6 RQ-045 en ✅ (o ❌ si se descartó) en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #65`, y el #52 cerrado según lo decidido, y CI en verde
