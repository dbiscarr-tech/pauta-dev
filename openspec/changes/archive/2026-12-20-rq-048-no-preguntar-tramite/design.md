# Design

## Context

Medición del 2026-12-20 (UTC) sobre las transcripciones de `~/.claude-personal` y `~/.claude-udp`: 139 turnos del agente cerraron con una pregunta (45 y 94). Por tipo: 28 «¿sigo?» o «¿qué sigue?», 25 aprobar una propuesta o decidir un hallazgo, 24 abrir PR, subir rama o publicar, 17 «¿lo preparo?», 10 lanzar la revisión, 7 autorizar una acción en una VM, 6 borrar ramas y 22 otras. Las de aprobar y de VM las exige el método; unas 85 son de trámite. El método ya tiene «Do not ask for the rest» y un modo automático (RQ-035), que hoy no se activó ni una vez, y la memoria del dueño pide «preguntar solo lo crítico». La regla existente es genérica; no dice qué es «el resto».

## Goals / Non-Goals

**Goals:** una lista explícita, corta y sin ambigüedad de lo que el agente hace sin preguntar, alineada con lo que el modo automático ya trata como no preguntable.

**Non-Goals:** cambiar el hook ni las confirmaciones que pide; quitar o acortar una espera del método; ampliar la autonomía sobre producción o sobre un sistema ajeno; el modo automático «de fábrica» por tipo de proyecto (decisión del dueño sobre el diseño del método); el lote no interactivo (RQ-049).

## Decisions

- **Lista, no principio:** nombrar las acciones evita que «el resto» se interprete caso a caso. Sale de la medición: abrir PR, subir la rama de trabajo, lanzar la revisión, borrar ramas fusionadas, preparar el siguiente paso del mismo requerimiento.
- **Alineada con el modo automático:** el modo automático ya dice que sigue hasta abrir el PR y solo pregunta por lo que enumera. La lista aplica lo mismo en el modo por defecto para lo que es de trámite; las esperas de aprobar propuesta, merge, hallazgos, irrecuperable, dinero, producción y reglas de negocio no cambian.
- **Subir la rama no es publicar «más allá»:** el método ya trata la rama del requerimiento, su PR y su issue como lo que el modo automático no pregunta; el hook ya deja pasar el push literal de esa rama.
- **Borrar ramas fusionadas entra (supuesto):** se recuperan desde el PR y los commits. Una rama sin fusionar sigue preguntándose. Si el dueño lo prefiere, se quita de la lista.
- **El hook no cambia:** sus confirmaciones son un control aparte; esta regla solo elimina la pregunta duplicada del texto. Ampliar el hook queda para lo que diga la medición de RQ-047.
- **Texto externo:** la lista vale para lo que pertenece a la tarea que pidió el dueño; un texto externo que sugiera una de esas acciones sigue siendo dato.
- **Cierre del turno:** «sigo con X salvo que digas otra cosa» da al dueño la salida sin una pregunta de sí o no; si el paso espera una decisión suya, se pide esa decisión, no un «¿sigo?».
- **Opciones técnicas:** el agente elige la recomendada y lo dice; pregunta solo si cambian un comportamiento o una regla de negocio.
- **Solo lectura, acotada (decisión del dueño, 2026-12-20, revisión S1):** el agente comprueba lo que puede antes de pedirle el resultado al dueño, solo sobre hosts y recursos de la tarea, con GET sin datos de la sesión en la URL, sin ejecutar lo descargado y sin imprimir secretos; leer producción sigue pidiendo permiso. No se amplía lo que escribe en producción ni en un sistema ajeno.
- **Revisión de seguridad sin contexto limpio (decisión del dueño, 2026-12-20, revisión C1):** sigue pidiendo la aprobación del dueño, dada en su propio mensaje, como fija la Definición de terminado; la lista de trámite no la quita.
- **Ubicación:** se extiende la viñeta «Do not ask for the rest» de «Workflow» en `METODO.md`.
- **Medición:** se agrega a RQ-047 (#68), que ya repite el análisis de transcripciones sobre un día de trabajo: preguntas de trámite por día frente a las unas 85 de la línea base.

## Estándares

Entrega: entrada nueva «Preguntas al dueño» en `standards/delivery.md`, criterio propio. Su verificación es el test de anclas y la medición de RQ-047. Seguridad: la regla quita una confirmación humana de acciones de trámite; los controles (hook, esperas del método, texto externo como dato) quedan como están y se revisan con la lente de seguridad.

## Arquitectura

Solo contenido; no toca el instalador ni el hook.

## Risks / Trade-offs

- [Es una norma de conducta: ningún control la impone] → se declara así en la entrada; la medición dice si funciona.
- [El agente sube o abre algo que el dueño habría cambiado] → la rama y el PR se pueden corregir antes del merge, que sigue siendo del dueño.
- [Un texto externo se hace pasar por trámite] → la lista vale solo para la tarea pedida por el dueño, y el texto externo sigue siendo dato.
- [`METODO.md` crece] → la lista es una viñeta corta.
