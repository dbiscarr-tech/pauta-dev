# Tasks

## 1. Medición

- [x] 1.1 Agregar en `docs/evaluacion-comportamiento.md` la sección de RQ-059 (tabla antes/después, lectura de anexos, script y límites); se comprueba volviendo a correr el script y comparando las cifras de la línea base (50.404, 3.010, 173 k, 54 %). Evidencia: el script de la sección da 23 sesiones, 1.811 turnos, 48.253, 175 k, 58 % y 14 y 7 omisiones; la línea base se reprodujo el 2026-12-24
- [x] 1.2 Crear el requerimiento de los anexos omitidos: fila en `docs/REQUIREMENTS.md`, issue `RQ-xxx` con etiqueta `backlog` y tarjeta en Todo; se comprueba con `gh issue view`. Evidencia: issue #109, fila RQ-065 y tarjeta en Todo

## 2. Cierre

- [x] 2.1 `openspec validate --all --strict` en verde y change archivado en el mismo PR. Evidencia: change archivado, `openspec validate --all --strict` sin fallas (27 de 27) y `npm run check` en verde con `review.md` (revisión de código en él)
- [x] 2.2 RQ-059 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila de RQ-059 en ✅
- [x] 2.3 PR con `Closes #96` y el CI en verde; el merge lo hace Diego. Evidencia: PR #110 con `Closes #96` y CI en verde sobre c228936; el merge queda para Diego
