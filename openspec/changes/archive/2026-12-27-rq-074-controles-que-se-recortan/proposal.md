## Why

RQ-074 (#103): al recortar o reescribir una regla o una skill se pierden controles sin que la propuesta lo diga. Pasó en las revisiones de RQ-060 (C1: un encargo perdió un paso) y de RQ-061 (C2, S1 y S9). Hoy «Comportamiento anterior» de `/revisar-cambio` lo detecta después de implementar, cuando el dueño ya aprobó la propuesta sin ver qué se perdía.

## What Changes

- Una regla nueva de `proposal` en `openspec/config.yaml` de este repositorio y en `skills/nuevo-proyecto/plantillas/config.yaml`: si el change recorta, reescribe o mueve un control (regla, skill, permiso, paso del CI), la propuesta lista cada comprobación que desaparece o se debilita y qué la reemplaza, o dice que queda sin reemplazo. El dueño aprueba esa lista al aprobar la propuesta.
- Un test que comprueba que las dos configuraciones traen la regla.
- Arreglo hallado en la revisión (C1): las reglas existentes con « #» quedan entre comillas, porque llegaban cortadas al agente.

Decisión de Diego (2026-12-27): la regla va en las dos configuraciones de OpenSpec y no en las reglas globales. Los proyectos que ya existen no la reciben solos.

No quita ni debilita ningún control: solo agrega.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `project-rules`: la configuración de OpenSpec pide en la propuesta la lista de lo que pierde un control recortado.

## Impact

- `openspec/config.yaml`, `skills/nuevo-proyecto/plantillas/config.yaml`, `src/content.test.ts`.
- La plantilla llega a los proyectos nuevos con `pauta-dev setup` y la siguiente versión publicada; este change no publica.
- Necesidades: integraciones (reglas para agentes de código). Sin API, datos, identidad, observabilidad, interfaz ni entrega.
