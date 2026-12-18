## 1. Estándar y reglas

- [x] 1.1 Agregar a `standards/ui.md` la entrada «Experiencia de uso y carga cognitiva» (formato de `standards/README.md`) con sus fuentes y fechas; `npm run check` en verde.
  - Evidencia: entrada en `standards/ui.md` (final del archivo); `npm run check` exit 0. Fuentes confirmadas por búsqueda solo en fuentes secundarias (2026-10-25): ISO 9241-210:2019 revisada y confirmada en 2025; WCAG 2.2 3.3.7, 3.3.8 y 3.2.6; 10 heurísticas de Nielsen. No se abrieron las páginas de W3C ni NN/g. Implementó Sonnet 5.5 (sesión, sin subagente).
- [x] 1.2 Agregar a `openspec/config.yaml` la regla `design` de la sección «Experiencia de uso» (solo si hay pantallas) y la línea de usuario y tarea en `proposal`; `openspec validate --all --strict`.
  - Evidencia: `openspec validate --all --strict` → 4 passed, 0 failed; reglas `proposal` y `design` en `openspec/config.yaml`. Implementó Sonnet 5.5 (sesión).

## 2. Skill y revisión

- [x] 2.1 Crear `skills/analizar-ux/SKILL.md` (según Agent Skills, hermana de `/evaluar-estandares`: solo lectura, borrador en el chat, recorrido cognitivo), registrarla en `perfiles/personal.json` y en la tabla del `README.md`; `src/content.test.ts` pasa.
  - Evidencia: `skills/analizar-ux/SKILL.md`, en `perfiles/personal.json` y `perfiles/base.json` y en la tabla del `README.md`; `npm run check` exit 0 (82 tests, incluidos los de contenido). Implementó Sonnet 5.5 (sesión).
- [x] 2.2 Agregar a `skills/revisar-cambio/SKILL.md` el criterio de UX en la revisión de código (solo con pantallas, severidad Media/Baja/Info).
  - Evidencia: párrafo de UX en el paso 2 de `skills/revisar-cambio/SKILL.md`; `npm run check` exit 0. Implementó Sonnet 5.5 (sesión).

## 3. Flujo y documentación

- [x] 3.1 Ajustar el paso 4 de la «Definición de terminado» en `global/CLAUDE.md` (contar pasos, decisiones y mensajes de error contra el `design.md`) y reflejarlo en `docs/metodologia.md`.
  - Evidencia: paso 4 en `global/CLAUDE.md` y `docs/metodologia.md`; `npm run check` exit 0. Implementó Sonnet 5.5 (sesión).
- [x] 3.2 Agregar `/analizar-ux` y la sección «Experiencia de uso» al flujo de `docs/metodologia.md` y a `docs/uso.md`.
  - Evidencia: viñeta nueva en `docs/metodologia.md`; `docs/uso.md` (perfiles, 7 skills, ejemplo) y `GUIA.md`; `npm run check` y `openspec validate --all --strict` en verde. Implementó Sonnet 5.5 (sesión).

## 4. Cierre

- [x] 4.1 `npm run check`, `openspec validate --all --strict`, `/revisar-cambio` (registrar en `review.md`), RQ-004 en ✅ y archivar el change.
  - Evidencia: `npm run check` exit 0; `openspec validate --all --strict` 4 de 4; revisión en `review.md` (subagente Opus 5.5, independiente, implementó Sonnet 5.5) con los 7 hallazgos resueltos; RQ-004 en ✅; change archivado. El paso 4 de la Definición de terminado (probar la app) no aplica: este repositorio no es una app.
