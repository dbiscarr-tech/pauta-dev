Tipo: metodología o contenido

## Why

RQ-014 (#88), que salió de RQ-013: `medir` tiene dos fallas que falsean sus cifras. (1) Lee los `review.md` de la carpeta en disco y no de `origin/main`, así que mide changes que aún no se mergean (ramas abiertas o sin subir). (2) Cuenta como corregido solo el hallazgo cuya decisión empieza con «Corregido» en texto plano; en otros proyectos las decisiones van en negrita (`**Corregido (delegado)** …`) o con la decisión del dueño por delante (`**Opción A (Diego, …).** Corregido en …`), y no se cuentan. Lo usa Diego al revisar cómo va el flujo de un proyecto.

## What Changes

- `medir` lee los `review.md` de `origin/main` (último fetch, sin hacer fetch él mismo, porque es de solo lectura). Si el proyecto no tiene `origin/main`, lee la carpeta en disco y lo avisa en «Avisos».
- Una decisión cuenta como corregida si, sin las marcas de negrita, empieza con «Corregido» o con la decisión del dueño («Opción …», «Decisión …») seguida de «Corregido».
- Documentar ambas reglas en `docs/metodologia.md`.
- Fuera de alcance: contar como corregidas decisiones «Resuelto …» u otras palabras (habría que definir qué significan), medir PR no mergeados y hacer `git fetch`.

## Capabilities

### New Capabilities

### Modified Capabilities

- `methodology-metrics`: la medición lee `origin/main` y reconoce decisiones en negrita.

## Impact

`src/medir.ts`, `src/infrastructure/reviews.ts`, `src/domain/metrics.ts`, sus tests y `docs/metodologia.md`. Necesidades: entrega (herramienta de medición; sin API, datos de usuarios, identidad ni pantallas). Solo lee git y archivos; no escribe.
