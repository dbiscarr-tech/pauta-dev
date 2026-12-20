## Why

RQ-039 (#42): los tests comprueban el código, no si un prompt, un agente o una skill se comporta bien; `src/content.test.ts` valida la estructura de las skills, no lo que hacen. Hoy un cambio de texto se da por bueno sin medirlo.

## What Changes

- Entrada «Evaluación de comportamiento no determinista» en `standards/integrations.md`, **en evaluación**: tabla de 5 a 10 casos, 3 corridas por caso, contra la versión anterior o sin la skill, con el umbral fijado antes de correr.
- Piloto de la entrada sobre la skill `revisar-cambio`, comparada con una revisión sin la skill.
- El porqué y el resultado en `docs/evaluacion-comportamiento.md`; las respuestas completas, en el laboratorio privado.

Decisiones de Diego (2026-12-20): la opción A de la evaluación (criterio en el change, sin herramienta en CI ni formato `evals.json`), en estado «en evaluación», y el piloto sobre `revisar-cambio`.

Fuera de alcance: adoptar la entrada (se decide con el resultado del piloto), corregir `revisar-cambio` según lo que salga (va en otro requerimiento) y cualquier herramienta o dependencia.

## Capabilities

### New Capabilities

- `behavior-evaluation`: la entrada del catálogo que dice cómo se evalúa el comportamiento no determinista.

### Modified Capabilities

Ninguna.

## Impact

- Necesidades: integraciones (agentes y skills) y entrega.
- Archivos: `standards/integrations.md`, `src/content.test.ts`, `docs/evaluacion-comportamiento.md`, `docs/REQUIREMENTS.md`.
- Costo del piloto: unas 48 corridas de subagentes (8 casos × 3 × 2 brazos).
