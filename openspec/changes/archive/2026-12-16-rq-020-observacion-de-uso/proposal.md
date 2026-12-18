Tipo: metodología o contenido

## Why

Lo que el dueño detecta usando una app ya entregada no tiene camino en el método: se corrige ahí y la siguiente app puede repetirlo. Caso del 2026-12-16: el dueño había pedido distinguir menús de submenús; se resolvió con estructura, se comprobaron clics, teclado y celular, y nadie comprobó que se viera (la marca de la página actual contrasta 1,09:1).

## What Changes

- `global/METODO.md`: paso «observación de uso» (clasificar, actuar según el caso sin editar reglas propias, cerrar contra la frase original).
- `standards/ui.md`, «Calidad percibida»: dos preguntas: «dónde se está se ve de un vistazo», con contraste medido en claro y oscuro, y «la pantalla sirve a una sola tarea».

## Capabilities

### New Capabilities
- `usage-feedback`: qué hace el agente con lo que el dueño observa en algo ya entregado.

### Modified Capabilities
- `ux-analysis`: «Calidad percibida» suma dos preguntas.

## Impact

- Interfaz: criterio nuevo en `standards/ui.md` (WCAG 2.2, 1.4.3 y 1.4.11). Sin skill ni dependencias nuevas.
- Reglas de agentes: cambia `global/METODO.md`, así que lleva revisión de código y de seguridad.

## Fuera de alcance

- Medición con usuarios o analítica de uso.
- Aplicar las dos preguntas a las pantallas que ya existen: cada app lo pide en su backlog.
