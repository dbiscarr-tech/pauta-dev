## 1. Medición

- [x] 1.1 Medir qué ocupa el contexto de las sesiones pasadas y escribir `docs/evaluacion-contexto.md` · evidencia: scripts en `lab-orquestacion/rq-076/`; 174 sesiones

## 2. Prueba

- [x] 2.1 Preparar las 3 tareas, sus respuestas y los 2 brazos; fijar el commit · evidencia: `lab-orquestacion/rq-076/correr.py` y `analizar.py`, commit `e6a9cef`
- [x] 2.2 Correr las 18 corridas (tope 15 USD) y anotar el resultado y la decisión según los criterios en `docs/evaluacion-contexto.md` · evidencia: 18 corridas, unos 1,7 USD; la regla no se adopta como estaba escrita (0 delegaciones); el dueño decidió agregar solo la frase de acotar salidas

## 3. Regla (decisión del dueño: solo acotar salidas)

- [x] 3.1 Test en `src/content.test.ts` que falle sin la regla · evidencia: `node --test src/content.test.ts` falló antes del cambio (1 fallo)
- [x] 3.2 Agregar la frase a `global/METODO.md` (≤ 16.384 bytes) · evidencia: 16.371 bytes; `check` en verde
- [x] 3.3 Verificar los estándares del design con su «Verificación» · evidencia: el test de formato de cada `SKILL.md` pasa en `check`; la evaluación quedó en `docs/evaluacion-contexto.md`

## 4. Definición de terminado

- [x] 4.1 Tests de la conducta clave (3.1) · evidencia: `src/content.test.ts`, «RQ-076»
- [x] 4.2 `npm run check` en verde · evidencia: 400 pasan, 0 fallan
- [x] 4.3 `/revisar-cambio`: código y seguridad · evidencia: `review.md`: dos rondas; la segunda sin hallazgos
- [x] 4.4 `npm run build` y `setup` y `doctor` en un HOME desechable, sin `CLAUDE_CONFIG_DIR` · evidencia: `setup --agente claude-code --yes` y `doctor` en un `HOME` desechable con `env -i`: al día, y la frase está en `CLAUDE.md`
- [x] 4.5 `openspec validate --strict` y archivar · evidencia: `openspec validate --all --strict`; archivado en este commit
- [x] 4.6 RQ-076 ✅ en `docs/REQUIREMENTS.md` · evidencia: fila en ✅
- [x] 4.7 PR con `Closes #137` y CI en verde; el merge es de Diego · evidencia: PR #142 con el CI en verde
