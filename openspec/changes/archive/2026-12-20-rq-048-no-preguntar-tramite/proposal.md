# Proposal

## Why

RQ-048 (#70): el método ya dice «Do not ask for the rest», pero el 2026-12-20 el agente cerró 139 turnos con una pregunta al dueño (45 en `~/.claude-personal`, 94 en `~/.claude-udp`) y 159 de los 268 mensajes reales del dueño miden menos de 25 caracteres («sí», «1», «ok»). Clasificadas: 28 «¿sigo con…?» o «¿qué sigue?», 24 «¿abro el PR?» o «¿hago el push?», 17 «¿lo preparo?», 10 «¿lanzo la revisión independiente?», 6 «¿borro la rama fusionada?»; en total unas 85 de trámite. Las 32 restantes las exige el método (aprobar propuestas, hallazgos) o son producción. La regla actual es genérica y no se cumple; hace falta una lista explícita.

## What Changes

- `global/METODO.md` («Do not ask for the rest»): lista explícita de lo que el agente no pregunta, lo anuncia y lo hace: abrir el PR, subir la rama de trabajo del requerimiento (`feat/` o `fix/`), lanzar la revisión de la Definición de terminado, borrar ramas ya fusionadas en `main` (locales y remotas), preparar el siguiente paso del mismo requerimiento y las comprobaciones de solo lectura que el agente puede hacer solo (un `curl` a un host, un `az … show`, correr un test, leer un log) en vez de pedirle el resultado al dueño.
- Cuando las opciones solo difieren en la técnica, el agente elige la recomendada y dice por qué; solo pregunta si cambian un comportamiento o una regla de negocio.
- Cada turno cierra con lo que sigue y «sigo con X salvo que digas otra cosa», no con una pregunta de trámite.
- `standards/delivery.md`: entrada «Preguntas al dueño», adoptada.
- Sin cambios: las esperas del método (aprobar la propuesta, el merge, los hallazgos que esperan al dueño), lo que ya se pregunta (borrar lo irrecuperable, publicar fuera de la rama, el PR y el issue, dinero, producción, reglas de negocio) y las confirmaciones del hook `guard.mjs`. El hook sigue pidiendo confirmación al `gh` que escribe y al push que no es la línea literal: quitar la pregunta del texto elimina la duplicada, no la del hook.
- La medición del efecto se agrega al requerimiento RQ-047 (#68), que ya mide RQ-046 sobre un día de trabajo.

Supuestos a confirmar por el dueño al aprobar: borrar las ramas ya fusionadas, locales y remotas, entra en la lista porque se recuperan desde el PR y los commits; si prefieres que eso se siga preguntando, se quita de la lista.

## Capabilities

### New Capabilities
- `routine-questions`: qué hace el agente sin preguntar al dueño y qué sigue esperando su decisión.

### Modified Capabilities

## Impact

Reglas del método (`global/METODO.md`), catálogo (`standards/delivery.md`) y sus tests (`src/content.test.ts`). Necesidades: entrega y seguridad (baja la confirmación humana de acciones de trámite, sin tocar el hook ni los controles). Sin dependencias nuevas; el instalador no cambia.
