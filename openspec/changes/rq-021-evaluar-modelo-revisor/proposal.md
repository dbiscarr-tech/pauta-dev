Tipo: análisis o decisión

## Why

RQ-021 (#4, antes ia_dev#113). `/revisar-cambio` fija `model: opus` y no hay medición que lo respalde: en el lab de orquestación Haiku, Sonnet y Opus hallaron 8 de 8 defectos sembrados en diffs chicos, así que esos casos no distinguen. Diego decide con el resultado si el modelo del revisor cambia.

## What Changes

- Se comparan Haiku, Sonnet y Opus sobre changes reales ya revisados, cada uno con las instrucciones completas de la skill, sin su línea `model:`.
- Primero un ensayo: 2 changes (RQ-002, seguridad; RQ-007, código) × 3 modelos × 1 repetición. Sirve para medir costo y ver si los casos distinguen; no decide el modelo.
- Los hallazgos se juntan sin autor y se confirman uno por uno. La referencia es la unión de lo confirmado, no lo que ya encontró Opus.
- Regla de decisión para el estudio completo, fijada antes de correr: Opus se mantiene si confirma al menos 15 % más de hallazgos Altos y Medios que Sonnet; si no, Sonnet pasa a ser el revisor y Opus queda para seguridad. Haiku entra para código chico y documentación solo si halla todos los Altos y Medios de esos casos.
- Entregable: `docs/evaluacion-revisor.md`.
- Fuera de alcance: otros proveedores (decisión de Diego: solo modelos de Claude), cambiar la skill o las reglas, y los repositorios de otras cuentas.

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- `docs/evaluacion-revisor.md` y `docs/REQUIREMENTS.md`. El script del ensayo queda en `~/Proyectos/lab-orquestacion`, junto al del piloto anterior.
- Necesidades: ninguna.
- No cambia lo que `ia_dev setup` instala.
- El ensayo cuesta dinero de la cuenta de Claude: tope de 3 USD por revisión (18 USD en total).
