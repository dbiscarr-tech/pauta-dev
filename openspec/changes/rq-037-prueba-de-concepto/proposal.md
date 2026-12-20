# Proposal

Tipo: metodología o contenido

## Why

RQ-037 (#41). Ya se trabaja con pruebas de concepto para saber si algo se puede hacer, pero el método solo exime a un prototipo del catálogo: le sigue exigiendo OpenSpec, tests, revisión y PR.

## What Changes

- `global/METODO.md`: la prueba de concepto responde «¿se puede?» con código desechable, en una rama `poc/…` que no llega a `main`, sin datos reales ni producción y con un plazo. La activa solo el dueño.
- Se eximen: catálogo, OpenSpec, tests, `check` y CI, `/revisar-cambio`, PR y Definición de terminado.
- No se exime: la sección «Security» ni preguntar antes de lo visible hacia afuera o difícil de deshacer.
- El issue del requerimiento guarda la pregunta, quién la activó, el plazo y la respuesta.
- `standards/README.md`, «Prototipos»: cómo se consolida si la idea sigue.

## Capabilities

### New Capabilities

- `proof-of-concept`: cuándo una prueba de concepto queda fuera del flujo completo y con qué límites.

### Modified Capabilities

## Impact

- `global/METODO.md`, `standards/README.md` y `src/content.test.ts`.
- Necesidades: seguridad (excepción a controles) y entrega (qué llega a `main`).
