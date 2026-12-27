# Proposal

## Why

RQ-069 (#122): cuando una decisión del dueño corrige algo ya corregido en otra revisión, el método solo propone escribir una regla (issue `estandar`). Una regla escrita depende de que el agente la lea y la cumpla, y suma texto: `docs/evaluacion-simplificacion.md` describe el ciclo de corregir cada hallazgo agregando texto. Caso real: al reescribir reglas se perdieron controles en las revisiones de RQ-060, RQ-061 y RQ-068.

## What Changes

- Ante un criterio que se repite, el agente propone primero un **control que lo impida**, en este orden: que el diseño no lo permita, los tipos, lint o CI, un test.
- La regla escrita se propone solo si ningún control sirve, y el borrador dice por qué.
- El borrador del control nombra el caso pasado con el que debe fallar; al implementarlo, se prueba contra ese caso.
- El issue se propone en el repositorio donde vive el control (`estandar` si es una regla del catálogo) y no se crea sin la aprobación del dueño, como hoy.

Fuera de alcance: «Usage observation» (ya pide corregir la app y sus tests), construir controles para casos pasados y decidir el #103.

## Capabilities

### New Capabilities

### Modified Capabilities
- `change-review`: el criterio recurrente pasa a control y, solo si no se puede, a regla.

## Impact

- `standards/method-feedback.md`, `standards/method-unattended.md`, `standards/method-autonomous.md`, `skills/revisar-cambio/SKILL.md`, `docs/metodologia.md`, `src/content.test.ts`, spec `change-review`.
- `global/METODO.md` no cambia (ya remite al anexo), así que no crece lo que se carga siempre.
- Necesidades: integraciones (reglas y skills para agentes).
- Revisión de seguridad: obligatoria, porque toca reglas y skills.
