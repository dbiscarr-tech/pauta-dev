# Tasks

## 1. Reglas

- [x] 1.1 En `global/CLAUDE.md`, «Flujo»: pasar el modo orquestador a opción por defecto en changes de código con 3 o más tareas.
  - Evidencia: `global/CLAUDE.md`, «Flujo»: orquestador por defecto con 3 o más tareas de código. Implementó Sonnet 5.5 (sesión).
- [x] 1.2 En `global/CLAUDE.md`, «Modelo»: `/clear` o `/compact` entre tareas de un change (o a ~150K de contexto) y entre requerimientos; Opus solo en `design.md`, `/revisar-cambio` y depuración tras un intento fallido en Sonnet.
  - Evidencia: `global/CLAUDE.md`, «Modelo»: `/clear` o `/compact` entre tareas y a ~150K; Opus acotado. Implementó Sonnet 5.5 (sesión).

- [x] 1.3 Quitar `opusplan` de «Modelo» y exigir anotar las decisiones de la conversación antes de limpiar el contexto (hallazgos C4 y C2).
  - Evidencia: `global/CLAUDE.md`, «Modelo». Implementó Sonnet 5.5 (sesión).
- [x] 1.4 Delta de la spec `change-review`: requisito «Modo orquestador por defecto» (hallazgo C1, opción A).
  - Evidencia: `specs/change-review/spec.md` del change; `openspec validate --strict`. Implementó Sonnet 5.5 (sesión).

## 2. Documentación

- [x] 2.1 Reflejar los cambios en `docs/metodologia.md` y `GUIA.md`.
  - Evidencia: `docs/metodologia.md` (línea de Modelo) y `GUIA.md` (paso 4). Implementó Sonnet 5.5 (sesión).

## 3. Cierre

- [x] 3.0 Tests: anclas «3 o más tareas» y «/compact» de `global/CLAUDE.md` en `src/content.test.ts` (hallazgo C3 de la revisión).
  - Evidencia: quitando «/compact» de `global/CLAUDE.md` el test falla; restaurado, `npm run check` exit 0. Implementó Sonnet 5.5 (sesión).

- [x] 3.1 `npm run check` en verde (tests de contenido incluidos).
  - Evidencia: `npm run check` exit 0. Implementó Sonnet 5.5 (sesión).
- [x] 3.2 `/revisar-cambio` por un agente o modelo distinto del que implementó; registrar en `review.md`.
  - Evidencia: `review.md` (subagente Opus 5.5, independiente; implementó Sonnet 5.5): 4 hallazgos (1 Media, 2 Bajas, 1 Info), todos resueltos: C3 delegado, C1 (opción A), C2 y C4 por decisión de Diego.
- [x] 3.3 Probar en la app corriendo: no aplica (este repositorio no es una app).
  - Evidencia: No aplica: este repositorio no es una app.
- [x] 3.4 `openspec validate --all --strict` y archivar el change en el mismo PR.
  - Evidencia: `openspec validate --all --strict` 5 de 5; change archivado.
- [x] 3.5 RQ-005 en ✅ en `docs/REQUIREMENTS.md`.
  - Evidencia: RQ-005 en ✅ en `docs/REQUIREMENTS.md`.
- [ ] 3.6 PR con `Closes #63` y CI en verde.
