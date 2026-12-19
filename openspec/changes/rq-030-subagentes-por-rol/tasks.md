# Tasks

## 1. Definiciones e instalación

- [x] 1.1 Crear `agentes/claude-code/subagentes/pauta-revisor.md` y `pauta-implementador.md` según el design; un test en `src/content.test.ts` valida nombre, herramientas, modelo, esfuerzo y la frase de texto como dato (estándares de integraciones y seguridad) — `node --test src/content.test.ts`: 40/40
- [x] 1.2 Agregar `subagentes` a `agente.json`, a los perfiles, a los tipos y a `buildDesiredFiles`; tests: se instalan en `{dir}/agents` con ambos perfiles, también con `CLAUDE_CONFIG_DIR`, y no en otros agentes — test «both profiles install the subagent definitions…» en `src/content.test.ts`
- [x] 1.3 Comprobar que el paquete incluye las definiciones (`src/package.test.ts`, estándar de entrega) — test «the public package ships the subagent definitions…» en `src/package.test.ts`

## 2. Reglas y documentación

- [x] 2.1 `skills/revisar-cambio/SKILL.md` y «Delegation» de `global/METODO.md` piden las definiciones donde existan; `npm run check` verde — `npm run check` verde (273/273)
- [x] 2.2 Fila en `README.md` y nota en `agente.json` de Claude Code (versión mínima y fuente) — fila en `README.md`; `notas` y `fuentes` de `agentes/claude-code/agente.json`

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave — tests de 1.1, 1.2 y 1.3
- [x] 3.2 `npm run check` verde — `npm run check` con salida 0, 273/273, dos corridas (una anterior abortó en `npm test` con «Abort trap: 6», sin test fallido)
- [x] 3.3 `/revisar-cambio`: código y seguridad, decisiones anotadas en `review.md` — `review.md`: código (Sonnet 5.5) y seguridad (Opus 5.5), independientes; sin hallazgos pendientes
- [ ] 3.4 Probado en una carpeta desechable: `ia_dev setup` y `doctor`; en una sesión real de Claude Code, cada definición carga con sus herramientas (el revisor sin Edit, Write, Agent ni `mcp__*`), el modelo pedido manda, y el campo `autoCompactWindow` no se rechaza en `claude --debug`
- [ ] 3.5 `openspec validate --strict` y change archivado en el PR
- [ ] 3.6 RQ-030 ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #21` y CI en verde
