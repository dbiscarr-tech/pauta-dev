# Tasks

## 1. Definiciones e instalación

- [x] 1.1 Crear `agentes/claude-code/subagentes/pauta-revisor.md` y `pauta-implementador.md` según el design; un test en `src/content.test.ts` valida nombre, herramientas, modelo, esfuerzo y la frase de texto como dato (estándares de integraciones y seguridad) — `node --test src/content.test.ts`: 40/40
- [ ] 1.2 Agregar `subagentes` a `agente.json`, a los perfiles, a los tipos y a `buildDesiredFiles`; tests: se instalan en `{dir}/agents` con ambos perfiles, también con `CLAUDE_CONFIG_DIR`, y no en otros agentes
- [ ] 1.3 Comprobar que el paquete incluye las definiciones (`src/package.test.ts`, estándar de entrega)

## 2. Reglas y documentación

- [ ] 2.1 `skills/revisar-cambio/SKILL.md` y «Delegation» de `global/METODO.md` piden las definiciones donde existan; `npm run check` verde
- [ ] 2.2 Fila en `README.md` y nota en `agente.json` de Claude Code (versión mínima y fuente)

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` verde
- [ ] 3.3 `/revisar-cambio`: código y seguridad, decisiones anotadas en `review.md`
- [ ] 3.4 Probado en una carpeta desechable: `ia_dev setup` y `doctor`; en una sesión real de Claude Code, cada definición carga con sus herramientas, el modelo pedido manda, y el campo `autoCompactWindow` no se rechaza en `claude --debug`
- [ ] 3.5 `openspec validate --strict` y change archivado en el PR
- [ ] 3.6 RQ-030 ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #21` y CI en verde
