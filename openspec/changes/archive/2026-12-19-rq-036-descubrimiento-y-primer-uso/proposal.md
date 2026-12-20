## Why

RQ-036 (#40): la plantilla de descubrimiento no pregunta qué queda fuera, cuándo está terminado ni cuál es el mayor riesgo, y se puede empezar a construir sin que el dueño la apruebe. Tampoco se mide cuánto tarda un usuario nuevo en obtener algo útil.

## What Changes

- La plantilla de descubrimiento pregunta además: qué no es; cómo se ve terminado; un usuario concreto (rol y situación, sin nombres de personas); y el mayor riesgo, con su prueba mínima, plazo y qué resultado haría abandonar la idea.
- En un proyecto nuevo no se propone el primer change hasta que el dueño apruebe el descubrimiento.
- `/disenar-interfaz` mide una tarea de primer uso: usuario nuevo, base sin datos, pasos hasta el primer resultado útil.

Fuera de alcance: umbrales de pasos; exigirlo a proyectos que ya tienen código o changes; criterios de difusión; la prueba de concepto (RQ-037).

## Capabilities

### New Capabilities

- `project-discovery`: qué pregunta el descubrimiento de un proyecto nuevo y su aprobación.

### Modified Capabilities

- `interface-design`: se mide la tarea de primer uso.

## Impact

- `skills/nuevo-proyecto/` (plantillas `00-descubrimiento.md` y `AGENTS.md`, `SKILL.md`), `skills/disenar-interfaz/SKILL.md`, `src/content.test.ts`.
- Necesidades: integraciones (skills para agentes), interfaz. Sin dependencias.
- Cambia skills: lleva revisión de seguridad.
