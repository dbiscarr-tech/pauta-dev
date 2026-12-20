# Tasks

## 1. Preparación

- [x] 1.1 El dueño elige los requerimientos A (lote) y B (sesión normal); se crean sus issues y se aprueban · verifies: owner
  - Evidencia: issues #74 (RQ-050, A) y #75 (RQ-051, B), filas en `docs/REQUIREMENTS.md`; el dueño respondió «A» (2026-12-20) a las candidatas propuestas
- [x] 1.2 Verificar las banderas de `claude -p` (`--permission-mode auto`, `--permission-prompts none`, `--max-budget-usd`, `--output-format json`, tope de turnos) con una corrida mínima en un worktree desechable
  - Evidencia: `claude -p` 2.1.353 en un worktree desechable con `--permission-mode auto --permission-prompts none --max-budget-usd 0.5 --max-turns 2 --output-format json --no-session-persistence` terminó (`end_turn`, `permission_denials` vacío, costo 0,105 USD). Las banderas existen y el JSON trae costo y duración; `--max-turns` se acepta aunque no aparece en `--help`, pero no se probó que corte (el tope efectivo es `--max-budget-usd` más `timeout`). Worktree y rama borrados

## 2. Medición

- [x] 2.1 Corrida A ejecutada: el trabajador en el worktree, con tope de costo y de tiempo; editó, pero el commit, el push y el PR (denegados) los hizo la sesión
  - Evidencia parcial (corrida 1, `claude -p`, worktree, 3 USD de tope): terminó en 32 s, 6 turnos, 0,232 USD; editó `docs/decisiones.md` (+32 líneas) y `npm run check` en verde, pero el comando encadenado `git add && git commit && git push` y `gh pr create` se denegaron (`permission_denials`: 2) porque no hay quién apruebe permisos. El resumen del trabajador afirmó que había commiteado, y no era cierto (cambio sin commit, sin commits sobre `origin/main`). Un segundo lote para repetir el push y el PR lo bloqueó el clasificador del modo automático de esta sesión; queda a decisión del dueño
- [x] 2.2 Corrida B: el requerimiento B en una sesión normal
  - Evidencia: PR #77 (modo automático); 0 preguntas de trámite; costo y tiempo no medidos (sin JSON de la sesión)
- [x] 2.3 `/revisar-cambio` sobre A y sobre B en sesión limpia (código con Sonnet, seguridad con Opus si aplica)
  - Evidencia: revisión de código de A (PR #76) y de B (PR #77), Sonnet 5.5 independiente, en la descripción de cada PR: 2 Baja y 2 Info en cada uno, corregidos (delegado) o sin acción

## 3. Resultado y cierre

- [x] 3.1 Sección «Lote sin preguntas (RQ-049)» en `docs/evaluacion-comportamiento.md` con la tabla de comparación, los límites y la decisión según el criterio de adopción
  - Evidencia: sección «Lote sin preguntas (RQ-049, 2026-12-20)» en `docs/evaluacion-comportamiento.md`; decisión confirmada por Diego el 2026-12-20
- [x] 3.2 `npm run check` en verde
  - Evidencia: 286 de 286
- [x] 3.3 `/revisar-cambio` del change en contexto limpio, con la decisión del dueño por hallazgo
  - Evidencia: `review.md`: código (Sonnet 5.5, independiente, modo automático); 8 hallazgos, todos con decisión
- [x] 3.4 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --all --strict` válido; archivado en `openspec/changes/archive/2026-12-20-rq-049-piloto-lote-sin-preguntas`
- [x] 3.5 RQ-049 en ✅ (o ❌ si se descarta) en `docs/REQUIREMENTS.md`
  - Evidencia: fila RQ-049 en ❌ (confirmado por Diego); RQ-050 y RQ-051 en 🔨 hasta fusionar sus PR
- [x] 3.6 PR con `Closes #71` y CI en verde
  - Evidencia: PR #78 con `Closes #71`; CI en verde sobre 762a404
