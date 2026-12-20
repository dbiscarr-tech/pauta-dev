## Why

RQ-044 (#63, origen #53): el método pide reutilizar lo que existe antes de crear, y `/revisar-cambio` ya dice, «con menor prioridad», que se busque «código repetido que ya existe en el proyecto o en el kit». No dice cómo, así que un agente puede reescribir algo que quedó fuera de su contexto y la revisión no lo ve. Pero `docs/evaluacion-simplificacion.md` (2026-12-20) dejó el #53 esperando una falla real, y las reglas se están recortando.

## What Changes

- **Primero se mide** (tareas 1.x): un diff inventado con un duplicado sembrado, un caso control sin duplicado y un caso de dos reglas parecidas que cambian por razones distintas, corridos 3 veces contra la línea actual. El umbral se escribe antes de correr.
- **Si la línea actual ya detecta el duplicado (2 de 3)**, el requerimiento se descarta (❌) sin editar la skill, y el resultado queda en `docs/evaluacion-comportamiento.md`.
- **Si no lo detecta**, se reemplaza esa línea de `skills/revisar-cambio/SKILL.md` por un criterio con método, de una o dos frases: por cada función, validación o regla nueva, buscar una equivalente en el repositorio y en el kit (por nombre, por los literales de la condición y por los tipos que usa) y citar las dos ubicaciones; no unir lo que cambia por razones distintas. Solo se adopta si pasa el umbral y no falla el control.
- Si se adopta: entrada «Duplicación en el diff» en `standards/delivery.md` y su ancla en `src/content.test.ts`. Sin detector de clones en `check` (fuera de alcance hasta medir si aporta).

## Capabilities

### New Capabilities

### Modified Capabilities
- `change-review`: la revisión de código busca duplicados del diff con un método y cita las dos ubicaciones (solo si se adopta).

## Impact

`skills/revisar-cambio/SKILL.md`, `standards/delivery.md`, `src/content.test.ts` y `docs/evaluacion-comportamiento.md`. Necesidades: entrega. Sin dependencias nuevas. No cambia el CI ni los proyectos existentes.
