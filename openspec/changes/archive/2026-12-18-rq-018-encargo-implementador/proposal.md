## Why

RQ-018 (#2): en modo orquestador implementa un modelo barato, que depende más de lo claro que sea el encargo, y la regla de delegación solo pide herramientas, plazo y avisos.

Medición (RQ-167 de un proyecto, 2026-12-18): 4 tareas encargadas a Haiku, ninguna relanzada ni subida de modelo; la sesión ajustó un diff. La muestra es chica (un change de pantallas sencillo) y no compara costo con una sola sesión.

## What Changes

- Todo encargo de implementación es autocontenido, con la lista de lo que llevaron esos encargos, más los casos borde.
- Diego pidió avanzar con esa propuesta el 2026-12-18.

## Capabilities

### New Capabilities

### Modified Capabilities
- `change-review`: qué lleva un encargo de implementación.

## Impact

`global/METODO.md`, `GUIA.md`, `docs/metodologia.md`, `src/content.test.ts`, `openspec/specs/change-review`. Necesidades: entrega (reglas para agentes). Los agentes instalados cambian con `ia_dev setup`.
