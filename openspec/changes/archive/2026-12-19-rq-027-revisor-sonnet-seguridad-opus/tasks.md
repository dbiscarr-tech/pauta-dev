# Tasks

## 1. Skill y reglas

- [x] 1.1 Ajustar las anclas de `src/content.test.ts`: la skill no declara `model:`, pide `sonnet` para código y `opus` para seguridad, y `METODO.md` nombra los modelos revisores. Evidencia: test «each review lens asks for its model…» en rojo antes de cambiar la skill
- [x] 1.2 `skills/revisar-cambio/SKILL.md`: quitar `model:`, un subagente por lente con su modelo, nueva regla de independencia y modelo por lente en `review.md`. Evidencia: diff de `skills/revisar-cambio/SKILL.md`; las anclas de la skill pasan
- [x] 1.3 `global/METODO.md` y `global/CLAUDE.md`: modelos revisores e independencia del punto 3. Evidencia: `node --test src/content.test.ts` en verde (24 pruebas)
- [x] 1.4 Revisar `skills/auditar-normas/SKILL.md`, `docs/metodologia.md` y `README.md` por la definición anterior y ajustarlos. Evidencia: diff de `README.md` y `docs/metodologia.md`; `auditar-normas` no cambia porque informa las «no» y «parcial», que siguen existiendo
- [x] 1.5 `docs/evaluacion-revisor.md`: análisis por modelo implementador, con sus límites. Evidencia: sección «Por modelo implementador»; cifras recalculadas desde `lab-orquestacion/results` (30 y 29 en los 10 changes)

## 2. Estándares

- [x] 2.1 Reglas y skills para agentes: el test de `SKILL.md` pasa. Evidencia: test «every SKILL.md follows the Agent Skills specification» en verde
- [x] 2.2 Privilegios: los encargos de la skill piden solo lectura. Evidencia: viñeta «Solo lectura» de «Lentes como subagentes» en la skill

## 3. Cierre (Definición de terminado)

- [x] 3.1 Tests de las anclas del comportamiento clave. Evidencia: test «each review lens asks for its model…»
- [x] 3.2 `npm run check` en verde. Evidencia: 250 pruebas, código de salida 0
- [x] 3.3 `/revisar-cambio` (código y seguridad) y decisiones en `review.md`. Evidencia: `review.md`, sin filas pendientes
- [x] 3.4 `ia_dev setup` y `doctor` en un HOME de prueba sin `CLAUDE_CONFIG_DIR`; una revisión de prueba muestra qué modelo respondió en cada lente. Evidencia: `setup` y `doctor` en un HOME desechable con `env -i` (todo al día, skill sin `model:`); en `review.md`, la lente de código respondió `claude-sonnet-5-5` y la de seguridad `claude-opus-5-5`
- [x] 3.5 `openspec validate --strict` y change archivado. Evidencia: `openspec validate --all --strict` y este change en `archive/`
- [x] 3.6 RQ-027 ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila de RQ-027
- [x] 3.7 PR con `Closes #16` y CI en verde. Evidencia: el PR de esta rama; su CI se comprueba en GitHub
