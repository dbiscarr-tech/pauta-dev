# Tasks

## 1. Reglas

- [x] 1.1 En `standards/ui.md`, entrada «Calidad percibida» con los cinco criterios, su verificación y lo descartado.
  - Evidencia: `standards/ui.md`, «Calidad percibida» (formato de `standards/README.md`). Implementó Sonnet 5.5 (sesión).
- [x] 1.2 En `global/CLAUDE.md`, paso 4 de la «Definición de terminado»: con pantallas, también los criterios de «Calidad percibida»; y en «Flujo», la regla de corrección repetida.
  - Evidencia: `global/CLAUDE.md`, paso 4 y viñeta «Criterio que se repite» en «Flujo». Implementó Sonnet 5.5 (sesión).
- [x] 1.3 En `skills/revisar-cambio/SKILL.md`: la calidad percibida en el criterio de UX (Baja o Info) y, en el paso 5, la búsqueda de correcciones repetidas y la propuesta de issue `estandar`.
  - Evidencia: `skills/revisar-cambio/SKILL.md`, paso 2 (UX) y paso 5 («Criterio que se repite»). Implementó Sonnet 5.5 (sesión).

## 2. Documentación

- [x] 2.1 Reflejar los cambios en `docs/metodologia.md` y `GUIA.md`.
  - Evidencia: `docs/metodologia.md` (paso 4 y «Criterio que se repite») y `GUIA.md` (paso 5). Implementó Sonnet 5.5 (sesión).

## 3. Cierre

- [x] 3.0 Tests: anclas de «Calidad percibida» (`standards/ui.md`, `global/CLAUDE.md`, `skills/revisar-cambio/SKILL.md`) en `src/content.test.ts`.
  - Evidencia: cambiando «### Calidad percibida» en `standards/ui.md` el test falla; restaurado, pasa. Implementó Sonnet 5.5 (sesión).
- [x] 3.1 `npm run check` en verde.
  - Evidencia: `npm run check` exit 0 (83 tests). Implementó Sonnet 5.5 (sesión).
- [x] 3.2 `/revisar-cambio` por un agente o modelo distinto del que implementó; registrar en `review.md`.
  - Evidencia: `review.md` (subagente Opus 5.5, independiente; implementó Sonnet 5.5): 7 hallazgos (1 Media, 4 Bajas, 2 Info), todos delegables y corregidos; `npm run check` exit 0.
- [x] 3.3 Probar en la app corriendo: no aplica (este repositorio no es una app).
  - Evidencia: No aplica: este repositorio no es una app.
- [x] 3.4 `openspec validate --all --strict` y archivar el change en el mismo PR.
  - Evidencia: `openspec validate --all --strict` 5 de 5; change archivado.
- [x] 3.5 RQ-006 en ✅ en `docs/REQUIREMENTS.md`.
  - Evidencia: RQ-006 en ✅ en `docs/REQUIREMENTS.md`.
- [ ] 3.6 PR con `Closes #65` y CI en verde.
