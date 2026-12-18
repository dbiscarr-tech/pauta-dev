# Proposal

## Why

RQ-007 (#67). El análisis de las métricas DORA 2026 para desarrollo con IA concluyó que no se adoptan como estándar ni como parte de la «Definición de terminado» (una sola persona, controles equivalentes ya existentes, riesgo de optimizar la métrica), pero que sí conviene medir con lo que el flujo ya registra. Hoy las mediciones (82 `review.md` en RQ-003, 121 sesiones en RQ-005) se hicieron a mano, y RQ-005 dejó pendiente el script como fase posterior. Quien lo usa es Diego, al decidir si una regla de la metodología funciona; la tarea es ver en un minuto cómo va el flujo de un proyecto sin recontar a mano.

## What Changes

- Un script de solo lectura, `npm run medir -- <ruta-del-proyecto>`, que imprime una tabla Markdown con: tiempo de issue a merge, hallazgos por revisión y porcentaje corregido, hallazgos Altos o Críticos por cambio, porcentaje de revisiones independientes, PR de arreglo (`fix/`) mergeados dentro de 14 días de un merge `feat/`, y tamaño del PR.
- Las fuentes son `review.md` (en `openspec/changes/` y `archive/`), git y `gh`. No escribe archivos ni instrumenta nada nuevo.
- Los valores son informativos: sin umbrales, sin gate y sin entrar en la «Definición de terminado».
- Se documenta en `docs/metodologia.md` y `GUIA.md`, con la advertencia de DORA: no medir volumen de código ni consumo de tokens, ni usar una métrica como meta.
- Fuera de alcance: consumo de tokens como meta, umbrales o gate, frecuencia de despliegue y tiempo de recuperación (solo para apps vendidas como servicio), y un tablero.

## Capabilities

### New Capabilities

- `methodology-metrics`: qué mide el script, de dónde, y que es de solo lectura e informativo.

### Modified Capabilities

## Impact

- `src/domain/` (cálculo puro), `src/infrastructure/` (lectura de `review.md`, git y `gh`), un punto de entrada en `src/`, `package.json` (script `medir`), tests, `docs/metodologia.md`, `GUIA.md`, `docs/REQUIREMENTS.md`.
- Necesidades del «Proceso en cada funcionalidad»: observabilidad (qué se mide y cómo se usa); ninguna otra.
- No cambia lo que `ia_dev setup` instala en los agentes.
