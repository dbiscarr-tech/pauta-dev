# Tasks

## 1. Reglas

- [x] 1.1 `skills/revisar-cambio/SKILL.md`: tabla de riesgo (qué toca el diff → qué lentes), la opción de lentes en paralelo con el umbral del design (subagentes de solo lectura, consolidación en un solo `review.md`) y el tope de 2 intentos en el paso 5.
  - Evidencia: `skills/revisar-cambio/SKILL.md` (sección «Profundidad de la revisión (tabla de riesgo)», lentes en paralelo con el umbral de 400 líneas y «Tope de intentos» en el paso 5). Umbral verificado contra fuentes externas y 9 PR propios (ver `design.md`). Las lentes son de solo lectura. Implementó Sonnet 5.5 (sesión; texto corto).
- [x] 1.2 `global/CLAUDE.md` (punto 3 de «Definición de terminado») y `docs/metodologia.md`: remitir a la tabla de riesgo y al tope de intentos, sin repetir su contenido.
  - Evidencia: `global/CLAUDE.md` (punto 3 de «Definición de terminado») y `docs/metodologia.md` (viñeta «Profundidad de la revisión»). Implementó Sonnet 5.5 (sesión).

## 2. Cierre

- [x] 2.0 Tests: anclas en `src/content.test.ts` para la tabla de riesgo, las lentes en paralelo y el tope de intentos; comprobar que fallan si se quita el texto.
  - Evidencia: anclas en `src/content.test.ts` para la skill, `global/CLAUDE.md` y `docs/metodologia.md`; quitando el texto de cada archivo el test falla (`fail 1`) y al restaurarlo vuelve a `fail 0`.
- [x] 2.1 Verificación del estándar de seguridad aplicado: la revisión de seguridad del change comprueba que la skill no da a los subagentes de lente permiso de escribir ni de corregir.
  - Evidencia: segunda revisión de `review.md` (seguridad, sin hallazgos): la skill deja las lentes en solo lectura (ninguna edita código, tests ni `review.md`) y no toca `agentes/` ni da credenciales, push a `main` ni merge.
- [x] 2.2 `npm run check` en verde.
  - Evidencia: `npm run check` exit 0 con 158 tests; `openspec validate rq-010-revision-lentes --strict` válido.
- [x] 2.3 `/revisar-cambio` por un agente o modelo distinto del que implementó, con revisión de seguridad (el change toca reglas y skills de agentes); registrar en `review.md`.
  - Evidencia: `review.md` (subagente Opus 5.5, independiente; implementó la sesión con Sonnet 5.5): 6 hallazgos de código (3 Bajos, 3 Info) y la revisión de seguridad sin hallazgos; C2, C4, C5 y C6 corregidos por delegación; C1 y C3 por decisión de Diego (opción B en ambos); `npm run check` exit 0 con 158 tests.
- [x] 2.4 Probar con el contenido instalado: `node dist/cli.js setup --agente claude-code --dry-run` y comprobar que la skill y `global/CLAUDE.md` llegan con el texto nuevo; el change no tiene pantallas.
  - Evidencia: `node dist/cli.js setup --agente claude-code --dry-run` desde el worktree: reemplazaría `~/.claude/CLAUDE.md` y `skills/revisar-cambio/SKILL.md` con el texto nuevo. No se instaló de verdad para no cambiar `~/.claude` antes del merge; el change no tiene pantallas.
- [x] `openspec validate --all --strict` y archivar el change en el mismo PR.
  - Evidencia: `openspec validate --all --strict` en verde (9 pasaron); change archivado como `2026-11-01-rq-010-revision-lentes`; la spec viva `change-review` suma los 3 requisitos.
- [x] RQ-010 en ✅ en `docs/REQUIREMENTS.md`.
  - Evidencia: RQ-010 en ✅ en `docs/REQUIREMENTS.md`.
- [x] 2.7 PR con `Closes #74` y CI en verde.
  - Evidencia: PR #78 con `Closes #74`; el CI (`check`) pasó en verde en 1m5s.
