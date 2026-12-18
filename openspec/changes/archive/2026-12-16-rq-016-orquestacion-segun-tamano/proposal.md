## Why

RQ-016 (#100): el modo orquestador es obligatorio desde 3 tareas. Un lab del 2026-12-15 (54 corridas, changes de 6 tareas que caben en un contexto) midió que así cuesta unas 4 veces más y tarda unas 4 veces más que una sesión sola, con los mismos tests aprobados, y que implementar con Haiku en vez de Sonnet cuesta la mitad.

## What Changes

- El modo por defecto pasa a ser una sola sesión. El orquestador se usa solo en changes grandes o cuando Diego lo pide (umbral: decisión D1 del design).
- En modo orquestador, implementa Haiku; si tras una corrección la tarea sigue fallando, la toma Sonnet.
- El revisor no cambia.
- Cómo volver atrás queda escrito en el design.

## Capabilities

### New Capabilities

### Modified Capabilities
- `change-review`: cuándo se usa el modo orquestador y qué modelo implementa.

## Impact

`global/METODO.md`, `global/CLAUDE.md`, `GUIA.md`, `README.md`, `docs/metodologia.md`, `openspec/specs/change-review`. Necesidades: entrega (reglas para agentes). Los agentes instalados cambian recién con `ia_dev setup`.
