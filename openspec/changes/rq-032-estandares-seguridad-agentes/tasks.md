## 1. Catálogo y revisión

- [x] 1.1 Test de anclas en `src/content.test.ts` para las tres entradas y la viñeta de la revisión; se comprueba viéndolo en rojo
  - Evidencia: test «the security criteria of RQ-032…», en rojo antes de escribir las entradas
- [ ] 1.2 Agregar las tres entradas a `standards/security.md` con el formato de `standards/README.md`; se comprueba con el test de anclas
- [ ] 1.3 Agregar la viñeta al paso 3 de `skills/revisar-cambio/SKILL.md`; se comprueba con el test de anclas
- [ ] 1.4 Fila de RQ-032 en `docs/REQUIREMENTS.md`, enlazada a #18, #25 y #27; se comprueba leyéndola

## 2. Verificación de los estándares

- [ ] 2.1 Excepciones: el diff no deja al agente aprobar una excepción; se comprueba en la revisión de seguridad
- [ ] 2.2 Solo lectura: las lentes de `/revisar-cambio` siguen pidiendo el tipo de solo lectura; se comprueba leyendo «Lentes como subagentes»
- [ ] 2.3 Controles parciales: cada entrada dice cómo se comprueba; se comprueba leyendo la «Verificación» de las tres

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-032 en ✅
- [ ] 3.7 PR con `Closes #18`, `Closes #25` y `Closes #27`, y CI en verde
