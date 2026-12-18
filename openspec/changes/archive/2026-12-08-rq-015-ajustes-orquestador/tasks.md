## 1. Reglas
- [x] 1.1 Agregar «Delegation» bajo «Orchestrator mode» en `global/METODO.md`, con las cinco reglas del design — Evidencia: `npm run check` en verde, 190 tests (sesión con Sonnet 5.5, sin subagente por ser Markdown)
- [x] 1.2 Reflejarlo en `GUIA.md` — Evidencia: `npm run check` en verde, 190 tests (sesión con Sonnet 5.5, sin subagente por ser Markdown)
- [x] 1.3 Anclas en `src/content.test.ts` (cubren la verificación de «Agentes de código») — Evidencia: `npm run check` en verde, 190 tests (sesión con Sonnet 5.5, sin subagente por ser Markdown)

## 2. Definición de terminado
- [x] 2.1 Tests de las anclas — Evidencia: test «METODO.md carries the delegation rules of the orchestrator mode»
- [x] 2.2 `npm run check` en verde — Evidencia: 190 pasan, 0 fallan, build correcto
- [x] 2.3 `/revisar-cambio` de código y seguridad (toca reglas y permisos de agentes) — Evidencia: `review.md`, subagente Opus 5.5; 10 hallazgos, todos corregidos
- [x] 2.4 `ia_dev setup` y `doctor` en un home desechable — Evidencia: `setup --agente claude-code` escribe 32 archivos, `doctor` sale con 0 y el CLAUDE.md instalado trae «Delegation»
- [x] 2.5 `openspec validate --strict` y archivar el change — Evidencia: `openspec validate --all --strict` tras archivar
- [x] 2.6 RQ-015 ✅ en `docs/REQUIREMENTS.md` — Evidencia: fila de RQ-015
- [ ] 2.7 PR con `Closes #N` y CI en verde
