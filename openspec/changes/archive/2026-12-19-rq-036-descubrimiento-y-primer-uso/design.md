## Context

`skills/nuevo-proyecto/plantillas/00-descubrimiento.md` tiene siete secciones y nada exige completarlo. `/disenar-interfaz` mide de 3 a 5 tareas por rol, ninguna de primer uso por regla.

## Goals / Non-Goals

**Goals:** cuatro preguntas, una puerta antes del primer change y una tarea más.

**Non-Goals:** cambiar `METODO.md` o la base de datos de una app; validar el documento con código.

## Decisions

- **La regla va en la plantilla `AGENTS.md` del proyecto y en `/nuevo-proyecto`, no en `METODO.md`:** la leen todos los agentes y no engorda lo que se carga en cada sesión.
- **La aprobación es una línea `Aprobado: AAAA-MM-DD`** en el descubrimiento, que se escribe solo cuando el dueño lo aprueba. Es norma de conducta, no un control técnico.
- **Primer uso cuenta como una de las tareas principales**, con el mismo aislamiento del recorrido; sin navegador rige lo ya escrito.

## Arquitectura

Solo contenido y tests de anclas; el instalador no cambia.

## Estándares

- Integraciones: «Reglas y skills para agentes de código» (`standards/integrations.md`), adoptado.
- Interfaz: «Diseño de la aplicación completa» (`standards/ui.md`), en evaluación; se le agrega la tarea sin cambiar su estado.

## Risks / Trade-offs

- [El documento se completa por cumplir] → lo aprueba el dueño.
