# Proposal

## Why

RQ-040 (#50): el método solo pone tope (2 intentos) a la corrección de hallazgos delegados. Un `check`, un CI o una prueba que sigue fallando no tiene límite, y el agente puede iterar sin avanzar y gastar sin control.

## What Changes

- `global/METODO.md`: regla «Retry cap»: tras 3 intentos fallidos sobre el mismo paso, el agente se detiene e informa. No hace pasar el paso debilitando la verificación. El modo automático no levanta el tope.
- `standards/delivery.md`: entrada «Tope de reintentos», adoptada.
- El tope de 2 de los hallazgos delegados no cambia.

Decisión del dueño (2026-12-20): 3 intentos.

## Capabilities

### New Capabilities
- `retry-limit`: cuántas veces insiste un agente en un paso que falla y qué hace al llegar al tope.

### Modified Capabilities

## Impact

Reglas del método (`global/METODO.md`), catálogo (`standards/delivery.md`) y sus tests (`src/content.test.ts`). Necesidades: entrega. Sin dependencias nuevas.
