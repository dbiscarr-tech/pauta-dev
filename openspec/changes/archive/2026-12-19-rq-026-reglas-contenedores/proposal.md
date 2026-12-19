## Why

RQ-026 (#15): el catálogo pide que una app pueda correr en Docker (`standards/architecture.md`), pero no dice cómo construir su imagen. Cada `Dockerfile` se escribe de nuevo y con criterios distintos: otra base, otra verificación de salud, sin escaneo.

## What Changes

- Nuevo `standards/infrastructure.md`, con las reglas de imágenes de contenedor: qué usar y cuándo se exige.
- El índice «Antes de X, lee Y» manda leerlo antes de escribir o cambiar un `Dockerfile` o un despliegue con contenedores.
- La imagen de release se optimiza: solo lleva lo que ejecuta (recomendaciones de Diego del 2026-12-19).
- Antes de adoptarlas, las reglas se contrastan con los `Dockerfile` existentes (seguridad, reproducibilidad, tamaño y tiempo de construcción).
- Decisiones de Diego (2026-12-19): las reglas son generales, para apps e infraestructura, no específicas de una organización; van en este repositorio; se parte por contenedores.
- Fuera de alcance: red, almacenamiento y publicación de servicios (un requerimiento cada uno); corregir los `Dockerfile` existentes (cada proyecto, cuando toque esa necesidad); un job de imagen en la plantilla de CI.

## Capabilities

### New Capabilities
- `infrastructure-standards`: reglas de infraestructura del catálogo y cuándo las lee el agente.

### Modified Capabilities

## Impact

`standards/infrastructure.md` (nuevo), `standards/README.md`, `standards/architecture.md`, `global/METODO.md`, `docs/modulos.md`, `docs/evaluacion-contenedores.md` (nuevo), `skills/evaluar-estandares`, `skills/nuevo-proyecto/plantillas/CLAUDE.md`, `src/content.test.ts`. Necesidades: seguridad, entrega (reglas para agentes). Los agentes instalados cambian recién con `ia_dev setup`.
