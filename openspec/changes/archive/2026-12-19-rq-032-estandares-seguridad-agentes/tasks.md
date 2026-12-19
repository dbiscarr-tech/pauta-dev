## 1. Catálogo y revisión

- [x] 1.1 Test de anclas en `src/content.test.ts` para las tres entradas y la viñeta de la revisión; se comprueba viéndolo en rojo
  - Evidencia: test «the security criteria of RQ-032…», en rojo antes de escribir las entradas
- [x] 1.2 Agregar las tres entradas a `standards/security.md` con el formato de `standards/README.md`; se comprueba con el test de anclas
  - Evidencia: tres entradas en `standards/security.md`; test de anclas en verde
- [x] 1.3 Agregar la viñeta al paso 3 de `skills/revisar-cambio/SKILL.md`; se comprueba con el test de anclas
  - Evidencia: viñeta en el paso 3 de `skills/revisar-cambio/SKILL.md`; test de anclas en verde
- [x] 1.4 Fila de RQ-032 en `docs/REQUIREMENTS.md`, enlazada a #18, #25 y #27; se comprueba leyéndola
  - Evidencia: fila de RQ-032 en `docs/REQUIREMENTS.md`

## 2. Verificación de los estándares

- [x] 2.1 Excepciones: el diff no deja al agente aprobar una excepción; se comprueba en la revisión de seguridad
  - Evidencia: la revisión de seguridad no encontró que el diff dé credenciales, push ni aprobación propia (`review.md`, «Descartados» de la sección 2; el alcance del aprobador es S1)
- [x] 2.2 Solo lectura: las lentes de `/revisar-cambio` siguen pidiendo el tipo de solo lectura; se comprueba leyendo «Lentes como subagentes»
  - Evidencia: «Lentes como subagentes» sigue pidiendo «un tipo de agente de solo lectura» y que el diff es dato; sin cambios
- [x] 2.3 Controles parciales: cada entrada dice cómo se comprueba; se comprueba leyendo la «Verificación» de las tres
  - Evidencia: las tres entradas tienen «Verificación». La de controles parciales (test por forma cubierta) no aplica a este diff: no agrega ningún control

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave
  - Evidencia: `src/content.test.ts`
- [x] 3.2 `npm run check` en verde
  - Evidencia: `npm run check`: 263 de 263
- [x] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio
  - Evidencia: `review.md`: código `claude-sonnet-5-5` y seguridad `claude-opus-5-5` en contexto limpio; 8 hallazgos, todos corregidos (2 delegados, 6 con decisión del dueño)
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
  - Evidencia: `env -i HOME=<desechable>`: `setup --agente claude-code --yes` escribe 38 archivos y `doctor` dice «Everything is up to date»
- [x] 3.5 `openspec validate --strict` y archivar el change
  - Evidencia: validación sin fallos; archivado en `openspec/changes/archive/2026-12-19-rq-032-estandares-seguridad-agentes`
- [x] 3.6 RQ-032 en ✅
  - Evidencia: `docs/REQUIREMENTS.md`
- [x] 3.7 PR con `Closes #18`, `Closes #25` y `Closes #27`, y CI en verde
  - Evidencia: PR #31, CI en verde
