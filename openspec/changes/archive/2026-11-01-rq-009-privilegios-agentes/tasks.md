# Tasks

## 1. Reglas

- [x] 1.1 `standards/security.md`: entrada «Agentes de código: privilegios y entradas no confiables» (adoptada) y entrada «Servidores MCP» (en evaluación), confirmando las citas contra el texto oficial de OWASP; `standards/integrations.md`: línea en «Reglas y skills para agentes de código» que apunta a la entrada.
  - Evidencia: `standards/security.md` («Agentes de código: privilegios y entradas no confiables», adoptada, y «Servidores MCP», en evaluación) y línea en `standards/integrations.md`. Citas confirmadas contra las páginas oficiales de OWASP GenAI Security Project (LLM01:2025 y LLM06:2025, 2025) y el PDF oficial «OWASP Top 10 for Agentic Applications for 2026» (2025-12-09), que usa «Least Agency and Least Privilege for Tools». Implementó Sonnet 5.5 (sesión; texto corto).
- [x] 1.2 `global/CLAUDE.md` («Seguridad y marcas»): las cuatro reglas del design, en el estilo y la extensión del resto de la sección.
  - Evidencia: `global/CLAUDE.md` («Seguridad y marcas»: dos viñetas con las cuatro reglas). Implementó Sonnet 5.5 (sesión).
- [x] 1.3 `skills/revisar-cambio/SKILL.md`: el disparador y el criterio de la revisión de seguridad para reglas, skills, permisos y automatizaciones de agentes.
  - Evidencia: `skills/revisar-cambio/SKILL.md` (disparador ampliado y viñeta «agentes y automatizaciones» en la revisión de seguridad). Implementó Sonnet 5.5 (sesión).

## 2. Documentación

- [x] 2.1 `docs/metodologia.md` y `GUIA.md`: describir el privilegio mínimo y el texto externo como dato.
  - Evidencia: `docs/metodologia.md` («Seguridad y marcas»). `GUIA.md` no menciona el detalle de seguridad (solo «seguridad» como contenido del global), así que no cambia. Implementó Sonnet 5.5 (sesión).

## 3. Cierre

- [x] 3.0 Tests: anclas en `src/content.test.ts` para la entrada, las reglas de `global/CLAUDE.md` y el criterio de `/revisar-cambio`; comprobar que fallan si se quita el texto.
  - Evidencia: anclas en `src/content.test.ts` para `security.md`, `global/CLAUDE.md` y `revisar-cambio`; quitando el texto de cada archivo el test falla (`fail 1` las tres veces) y al restaurarlo vuelve a `fail 0`.
- [x] Verificación del estándar de seguridad adoptado: la revisión de seguridad de 3.2 comprueba que el change no concede credenciales de producción ni push a `main` y que ninguna regla trata el texto externo como instrucción.
  - Evidencia: segunda revisión de `review.md` (seguridad): el change no concede credenciales ni permisos nuevos y ninguna regla trata el texto externo como instrucción; S1 (el token no impone la regla de ramas y PR) resuelto por decisión de Diego con la opción (a), norma de conducta y seguimiento en RQ-002.
- [x] 3.2 `npm run check` en verde.
  - Evidencia: `npm run check` exit 0 con 155 tests; `npm audit --omit=dev --audit-level=high`: 0 vulnerabilidades.
- [x] `/revisar-cambio` por un agente o modelo distinto del que implementó, con revisión de seguridad (el change toca reglas de agentes); registrar en `review.md`.
  - Evidencia: `review.md` (subagente Opus 5.5, independiente; implementó la sesión con Sonnet 5.5): 4 hallazgos de código (1 Baja, 3 Info; C1 a C4 corregidos por delegación) y 1 de seguridad (S1, Media; decisión de Diego: opción (a)); `npm run check` exit 0.
- [x] 3.4 Probar con el contenido instalado: `node dist/cli.js setup` en modo de vista previa y comprobar que `global/CLAUDE.md` llega con las reglas nuevas; el change no tiene pantallas.
  - Evidencia: `node dist/cli.js setup --agente claude-code --dry-run` desde el worktree: reemplazaría `~/.claude/CLAUDE.md`, `standards/security.md` y `skills/revisar-cambio/SKILL.md` (13 archivos escritos, 0 con respaldo). No se instaló de verdad para no cambiar `~/.claude` antes del merge; el change no tiene pantallas.
- [x] `openspec validate --all --strict` y archivar el change en el mismo PR (la spec nueva lleva su `## Purpose` real, no «TBD»).
  - Evidencia: `openspec validate --all --strict` en verde (8 pasaron); change archivado como `2026-11-01-rq-009-privilegios-agentes` y la spec `agent-privileges` con su `## Purpose` real.
- [x] RQ-009 en ✅ en `docs/REQUIREMENTS.md`.
  - Evidencia: RQ-009 en ✅ en `docs/REQUIREMENTS.md`.
- [x] 3.7 PR con `Closes #73` y CI en verde.
  - Evidencia: PR #77 con `Closes #73`; el CI (`check`) pasó en verde en 1m9s.
