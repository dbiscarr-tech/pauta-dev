## Why

RQ-043 (#61, borrador en #51): nada busca credenciales escritas en el código. Hoy depende de la conducta del agente y de la revisión.

## What Changes

- CI de la plantilla de `nuevo-proyecto` y de este repositorio: un paso que revisa todo el historial con Betterleaks, con versión y suma de verificación fijadas, y deja el job en rojo ante un hallazgo, sin mostrar el secreto en el log.
- `standards/security.md`: entrada «Secretos en el repositorio», con lo que el control no cubre.
- `global/METODO.md`: el escaneo se suma a la lista de lo que corre el CI en cada PR.
- Los proyectos que ya existen no se tocan: cada uno lo agrega en su propio change.

Por decidir al aprobar: la herramienta. Se propone Betterleaks (ver `design.md`).

## Capabilities

### New Capabilities
- `secret-scanning`: qué revisa el CI para encontrar credenciales y qué pasa ante un hallazgo.

### Modified Capabilities

## Impact

`skills/nuevo-proyecto/plantillas/ci.yml`, `.github/workflows/ci.yml`, `standards/security.md`, `global/METODO.md` y `src/content.test.ts`. Necesidades: seguridad y entrega. Dependencia nueva solo del CI: el binario de Betterleaks (MIT); el paquete npm no cambia.
