# Proposal

## Why

RQ-042 (#58): las reglas del método crecieron hasta pedir más de lo que las recomendaciones vigentes aconsejan y dejan poco margen al agente (`docs/evaluacion-simplificacion.md`).

## What Changes

Primera tanda: las tres reglas más largas que se revisaron (909 palabras hoy).

- «Retry cap»: queda en parar tras unos 3 intentos reales sin avance y no debilitar la verificación. **Cambia el comportamiento**: se quita la contabilidad de intentos.
- «Automatic mode» y «Proof of concept»: el mismo comportamiento con menos texto.
- La versión corta se adopta solo si rinde al menos igual que la larga en casos de prueba.

Fuera de esta tanda: el resto de `METODO.md`, las skills y los estándares.

## Capabilities

### New Capabilities

### Modified Capabilities
- `retry-limit`: se detiene por falta de avance, sin reglas de conteo.

## Impact

`global/METODO.md`, `standards/delivery.md`, `standards/method-orchestration.md`, `src/content.test.ts` y `docs/`. Necesidades: entrega, seguridad. Sin dependencias nuevas.
