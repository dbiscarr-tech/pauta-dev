Tipo: metodología o contenido

## Why

RQ-023 (#116): en 4 sesiones con subagentes el contexto promedió ~190K tokens por llamada en 3 de 4, y entre el 69 % y el 74 % de las llamadas iban sobre ~150K. Es el mayor factor de costo (la relectura del caché domina). Claude Code compacta solo (autocompact) y recomienda su modo `auto`; si alguien lo desactiva o lo deja en un valor extraño, el costo sube sin aviso. La usa Diego al trabajar con Claude Code.

## What Changes

- Regla en `global/METODO.md` (`global/CLAUDE.md` guarda solo preferencias personales): al empezar a trabajar en una sesión, la sesión principal lee solo `modelSettings.<modelo>.autoCompactWindow` de los ajustes de Claude Code; si existe y no es `auto`, se lo dice a Diego y sugiere `/autocompact auto`. Si falta o no se puede leer, no dice nada. No cambia el ajuste él.
- La misma línea en `guidance` de `apply` de `openspec/config.yaml` y de la plantilla de `nuevo-proyecto`; alinear `GUIA.md` y `docs/metodologia.md` (`README.md` no describe el flujo).
- Fuera de alcance: comando o código nuevo, hooks, `statusLine`, escribir en los ajustes del agente (fusionar JSON sigue fuera de alcance desde RQ-002) y comparar `auto` con un valor menor como `150000`. Si más adelante se quiere afinar el valor, será otro requerimiento con su medición.

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

`global/METODO.md`, `openspec/config.yaml`, `skills/nuevo-proyecto/plantillas/config.yaml`, `GUIA.md` y `docs/metodologia.md`. Necesidades: entrega (reglas para agentes) y seguridad (agentes de código: solo lee la clave del autocompact de los ajustes del propio usuario). Los agentes instalados cambian recién con `ia_dev setup`.
