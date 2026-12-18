## 1. Regla

- [x] 1.1 Ancla del test y regla en `METODO.md`, `GUIA.md` y `docs/metodologia.md` — evidencia: `src/content.test.ts`; implementó `claude-sonnet-5-5` (sesión única)

## 2. Cierre

- [x] 2.1 `npm run check` — evidencia: verde, 248 tests; `openspec validate --all --strict` sin fallos
- [x] 2.2 `/revisar-cambio` — evidencia: `review.md` (subagente `claude-opus-5-5`): C1 corregido (delegado) y S1 corregido con decisión de Diego
- [x] 2.3 `openspec validate --all --strict`, archivar, ✅ y PR con `Closes #2` (tipo metodología: la prueba con `setup` y `doctor` en un home desechable) — evidencia: `setup` y `doctor` en un home desechable, al día; este archivado y el PR
