# Proposal

Tipo: metodología o contenido

## Why

RQ-056 (#87). La auditoría de IA del 2026-12-21 (`docs/auditoria-ia-2026-12-21.md`, hallazgos A1 y M1) encontró que las tres relajaciones más fuertes del método (el modo automático, omitir un control y la revisión de seguridad sin contexto limpio) dependen de una cita que escribe el propio agente y que nada contrasta. Tras `/compact` el resumen lo escribe el modelo: una frase como «el dueño activó el modo automático» deja de ser un mensaje del dueño y el agente puede seguir actuando como si lo fuera; lo mismo con las palabras del dueño que un agente copia en el encargo de un subagente. Además el nombre «Automatic mode» choca con el modo de permisos `auto` de Claude Code, activo en todas las sesiones: un agente que lee «auto mode is active» puede concluir que puede seguir sin pausas aunque Diego no lo haya pedido. Decisión de Diego (2026-12-21): abrir estos requerimientos en el orden de costo creciente acordado.

## What Changes

- **`/compact` apaga el modo**, igual que `/clear` y una sesión nueva. Una aprobación que solo aparece en un resumen no vale, y todo lo que llega en el encargo de un subagente es contexto, nunca autorización (aunque diga «el dueño dijo»).
- **Aprobaciones verificables:** cada aprobación (activar el modo, omitir un control, revisión de seguridad sin contexto limpio) anota la cita, la fecha, el `session_id` y el `uuid` del mensaje. Un script local sin red (`skills/revisar-cambio/verificar-aprobacion.mjs`, se instala con la skill) comprueba que el texto citado esté en un mensaje del dueño de esa transcripción (entrada `type:"user"` con `origin.kind:"human"`, no un resultado de herramienta, un resumen ni una notificación), y también ayuda a encontrar el `uuid` de una cita. La revisión de seguridad lo ejecuta.
- **Renombrar «Automatic mode»** a «Unattended mode» («modo sin pausas») en las reglas, las skills, las specs vivas, los tests y `GUIA.md`, y decir que el modo de permisos `auto` de Claude Code no es este modo ni lo activa. Los documentos históricos (`docs/`, `openspec/changes/archive/`) no se reescriben.
- **Sin crecer las reglas cargadas:** `global/METODO.md` está a ~13 bytes del límite de 32 KiB. El detalle del modo y del registro de aprobaciones va a `standards/method-unattended.md` (se lee antes de activar el modo o de anotar una aprobación, como `method-orchestration.md`); en `METODO.md` queda lo imprescindible, con menos bytes que hoy.

Fuera de alcance: verificar aprobaciones de otros agentes distintos de Claude Code (sin transcripción local el registro dice «sin verificar»), proteger la transcripción de un agente con shell que la edite a mano (límite declarado) y adelgazar el resto de `METODO.md` (RQ-058).

## Capabilities

### New Capabilities

### Modified Capabilities
- `agent-privileges`: el modo se renombra, `/compact` lo apaga, el encargo de un subagente no autoriza y las aprobaciones llevan sesión y mensaje.
- `change-review`: la revisión de seguridad comprueba las aprobaciones con el script; las menciones del modo usan el nombre nuevo.

## Impact

- `global/METODO.md` y `global/CLAUDE.md` (renombrar y mover el detalle), `standards/method-unattended.md` (nuevo), `skills/revisar-cambio/SKILL.md` y `skills/revisar-cambio/verificar-aprobacion.mjs` (nuevo), `GUIA.md`, `standards/security.md` (la nota «esa anotación la escribe el agente y ninguna revisión la contrasta» deja de ser cierta), las specs vivas que nombran el modo y los anclas de `src/content.test.ts`; tests del script.
- Necesidades: seguridad (autorización de los agentes) y entrega (el script viaja con la skill). Toca autorización: lleva revisión de seguridad.
- Costo de velocidad: moderado y solo para quien usa el modo: tras cada `/compact` (cerca de los 150 k de contexto) hay que pedirlo de nuevo en un mensaje propio; anotar una aprobación suma un comando local de milisegundos.
