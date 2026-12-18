## Why

RQ-025 (#9): el umbral «8 o más tareas» del modo orquestador se lee de dos formas. RQ-168 y RQ-167 de un mismo proyecto tenían 9 casillas (5 de implementación y 4 de cierre): la primera se aplicó en una sola sesión y la segunda en modo orquestador.

## What Changes

- El umbral cuenta solo las tareas de implementación. Las de cierre de la «Definición de terminado» (gate, revisión, prueba, archivo y PR) no cuentan, porque las hace la sesión.
- Diego aprobó corregirlo el 2026-12-18, a partir de la recomendación de la revisión de uso («sí, corrige autónomamente»).

## Capabilities

### New Capabilities

### Modified Capabilities
- `change-review`: cómo se cuentan las tareas para usar el modo orquestador.

## Impact

`global/METODO.md`, `GUIA.md`, `docs/metodologia.md`, `src/content.test.ts`, `openspec/specs/change-review`. Necesidades: entrega (reglas para agentes). Los agentes instalados cambian recién con `ia_dev setup`.
