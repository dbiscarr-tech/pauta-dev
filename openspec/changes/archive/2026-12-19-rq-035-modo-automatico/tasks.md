# Tasks

## 1. Implementación

- [x] 1.1 `guard.mjs`: no preguntar en el push de ramas `feat/` y `fix/` según el design, con un test por cada forma que libera o retiene (`src/claude-permissions.test.ts`) — evidencia: `node --test src/claude-permissions.test.ts` (5/5); las sustituciones y `xargs` también preguntan
- [x] 1.2 `global/METODO.md`: modo automático (activación, qué pregunta, registro de decisiones, seguridad), con su test de ancla en `src/content.test.ts` — evidencia: test «automatic mode» de `src/content.test.ts`
- [x] 1.3 `skills/revisar-cambio/SKILL.md`: clasificación en modo automático — evidencia: mismo test (anclas de `/revisar-cambio`)
- [x] 1.4 `README.md` y `GUIA.md`: política de push y modo automático, con lo que el hook no ve — evidencia: `README.md` y `GUIA.md`; `npm run check` 266/266

## 2. Estándares

- [x] 2.1 Seguridad («Agentes de código»): comprobar excepción con quien la aprueba, control parcial enumerado y test por forma — evidencia: excepción: la aprueba el dueño al activar el modo (`METODO.md`); límites en `README.md` y `design.md`; cada forma liberada y retenida en `src/claude-permissions.test.ts`

## 3. Definición de terminado

- [x] 3.1 Tests de la lógica central (los de 1.1 y 1.2) — evidencia: tests de 1.1 y 1.2
- [x] 3.2 `npm run check` en verde — evidencia: `npm run check`, 266/266
- [x] 3.3 `/revisar-cambio`: código y seguridad, hallazgos decididos — evidencia: `review.md`: código (Sonnet) y seguridad (Opus), 10 hallazgos con decisión
- [x] 3.4 `ia_dev setup` y `doctor` en un home temporal (sin tocar la configuración real) — evidencia: `env -i HOME=<tmp> … setup --agente claude-code` y `doctor` (exit 0); el hook instalado no responde en `feat/x` y pregunta en `main`
- [x] 3.5 `openspec validate --all --strict` y change archivado — evidencia: `openspec validate --all --strict` 17/17; archivado en este commit
- [x] 3.6 RQ-035 en ✅ en `docs/REQUIREMENTS.md` — evidencia: fila RQ-035 en ✅
- [x] 3.7 PR con `Closes #33` y CI en verde — evidencia: PR #35, CI en verde
