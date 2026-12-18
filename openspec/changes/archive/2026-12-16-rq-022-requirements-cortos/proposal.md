Tipo: metodología o contenido

## Why

RQ-022 (#115): el validador de OpenSpec avisa (nivel INFO, umbral fijo de 500 caracteres) de 14 requirements «muy largos». Tres pasan de 1000 y mezclan varias reglas en un solo párrafo: «Delegación a subagentes», «Uso del modo orquestador» y «Calidad percibida de las pantallas». Un requirement con una sola regla se lee, se cita y se revisa mejor. Lo usan Diego y los agentes al leer y escribir specs. Además, la regla del «avance breve» en `METODO.md` puede leerse como si acortara los informes del agente; solo vale para los avisos de subagentes y el cierre de tarea.

## What Changes

- Partir los 3 requirements en requirements de una sola regla, de máximo 500 caracteres, con los escenarios repartidos (sin perder ninguna regla ni escenario). Los otros 11 avisos se dejan.
- Regla en `rules.specs` de `openspec/config.yaml` y de la plantilla de `nuevo-proyecto`: un requirement = una regla, máximo 500 caracteres, el detalle en los escenarios.
- Aclarar en `global/METODO.md` (viñeta «Short progress») que el avance breve es el de los avisos de subagentes y el cierre de tarea, no los informes ni las revisiones; alinear el requirement de la spec.
- Fuera de alcance: medir la longitud de los mensajes (impacto menor al 1 % del costo) y partir los otros 11 requirements.

## Capabilities

### New Capabilities

### Modified Capabilities

- `change-review`: «Delegación a subagentes» y «Uso del modo orquestador» se parten en requirements más cortos.
- `ux-analysis`: «Calidad percibida de las pantallas» se parte en requirements más cortos.

## Impact

`openspec/specs/change-review/spec.md`, `openspec/specs/ux-analysis/spec.md`, `global/METODO.md`, `openspec/config.yaml` y `skills/nuevo-proyecto/plantillas/config.yaml`. Necesidades: entrega (reglas para agentes). Los agentes instalados cambian recién con `ia_dev setup`.
