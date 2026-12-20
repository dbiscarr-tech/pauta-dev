# Design

## Context

Medición, no cambio de reglas. Resultado esperado: una decisión informada sobre adoptar o descartar el lote no interactivo.

**Goals:** comparar un lote con una sesión normal en preguntas al dueño, costo, tiempo y hallazgos. **Non-Goals:** adoptar el lote, tocar producción o UDP, cambiar `pauta-implementador`.

## Decisions

1. **Dos requerimientos equivalentes, no uno repetido.** A (lote) y B (sesión normal) son pendientes reales de solo documentación o método, de tamaño parecido; repetir el mismo contaminaría la segunda corrida. Cuáles son A y B lo elige el dueño al aprobar (no hay hoy otro RQ pendiente de ese tipo; se crearían como issues `RQ-xxx` aprobados antes de medir).
2. **Lote con límites duros.** Worktree propio, `claude -p --permission-mode auto --permission-prompts none --max-budget-usd <tope> --output-format json`, con tope de turnos si la bandera existe (si no, el tope de costo y un `timeout`). Sin credenciales de producción; solo su rama `feat/`; no mergea.
3. **Revisión fuera del trabajador.** La lanza después una sesión limpia (código con Sonnet, seguridad con Opus); un subagente no lanza otros.
4. **Medidas.** Preguntas al dueño: en B, turnos que cierran con una pregunta de trámite (mismo criterio de RQ-048); en A, las que el trabajador devolvió como bloqueo. Costo y tiempo: del JSON de `claude -p` y del reloj; en B, de la transcripción. Hallazgos: los de `review.md` por severidad.
5. **Criterio de adopción**, fijado antes de correr: el lote se adopta solo si tiene menos preguntas al dueño y hallazgos iguales o menores, y su costo y tiempo no pasan del doble de B. Con una muestra de 1 contra 1 el resultado orienta, no prueba; se dice en los límites.

## Risks / Trade-offs

- Muestra mínima y dos requerimientos distintos: la diferencia puede ser del requerimiento, no del modo. Se anota en «Límites».
- El trabajador empuja y abre un PR sin pasar por el dueño: está permitido solo para su rama y PR (ya cubierto por «Do not ask for the rest» de RQ-048); la prueba va en un repositorio privado y sin datos reales.
- Las banderas pueden diferir de lo investigado: se verifican con `claude -p --help` y una corrida mínima antes del piloto.

## Open Questions

- ¿Cuáles son A y B? Propuesta: dos mejoras pequeñas de documentación que el dueño ya quiera (por ejemplo, una sección de `docs/` o una entrada del catálogo); las indica el dueño.
