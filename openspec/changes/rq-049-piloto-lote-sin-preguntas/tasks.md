# Tasks

## 1. Preparación

- [ ] 1.1 El dueño elige los requerimientos A (lote) y B (sesión normal); se crean sus issues y se aprueban · verifies: owner
- [x] 1.2 Verificar las banderas de `claude -p` (`--permission-mode auto`, `--permission-prompts none`, `--max-budget-usd`, `--output-format json`, tope de turnos) con una corrida mínima en un worktree desechable
  - Evidencia: `claude -p` 2.1.353 en un worktree desechable con `--permission-mode auto --permission-prompts none --max-budget-usd 0.5 --max-turns 2 --output-format json --no-session-persistence` terminó (`end_turn`, `permission_denials` vacío, costo 0,105 USD). Las banderas existen y el JSON trae costo y duración; `--max-turns` se acepta aunque no aparece en `--help`, pero no se probó que corte (el tope efectivo es `--max-budget-usd` más `timeout`). Worktree y rama borrados

## 2. Medición

- [ ] 2.1 Corrida A: el trabajador en el worktree, con tope de costo y de tiempo; edita, commitea, empuja su rama y abre el PR
  - Evidencia: PR, JSON de salida (costo, turnos, duración) y bloqueos devueltos
- [ ] 2.2 Corrida B: el requerimiento B en una sesión normal
  - Evidencia: PR y conteo de preguntas de trámite, costo y tiempo de la transcripción
- [ ] 2.3 `/revisar-cambio` sobre A y sobre B en sesión limpia (código con Sonnet, seguridad con Opus si aplica)
  - Evidencia: `review.md` de cada uno

## 3. Resultado y cierre

- [ ] 3.1 Sección «Lote sin preguntas (RQ-049)» en `docs/evaluacion-comportamiento.md` con la tabla de comparación, los límites y la decisión según el criterio de adopción
  - Evidencia: la sección y su revisión por el dueño
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` del change en contexto limpio, con la decisión del dueño por hallazgo
- [ ] 3.4 `openspec validate --strict` y archivar el change
- [ ] 3.5 RQ-049 en ✅ (o ❌ si se descarta) en `docs/REQUIREMENTS.md`
- [ ] 3.6 PR con `Closes #71` y CI en verde
