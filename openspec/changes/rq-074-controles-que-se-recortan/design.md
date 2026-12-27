# Design

## Context

`openspec instructions proposal` entrega al agente las `rules.proposal` de `openspec/config.yaml` justo al escribir la propuesta. `/revisar-cambio` ya compara cada control movido o reescrito con su versión anterior («Comportamiento anterior»).

## Goals / Non-Goals

**Goals:** que el dueño vea lo que se pierde antes de aprobar.

**Non-Goals:** cambiar las reglas globales o `/revisar-cambio`; actualizar el `config.yaml` de proyectos existentes; publicar una versión.

## Decisions

- **Regla de `proposal` en `config.yaml`, no en `global/METODO.md`** (decisión de Diego, 2026-12-27): se lee solo al proponer y no gasta contexto en cada sesión.
- **El mismo texto en las dos configuraciones**, entre comillas (un «: » sin comillas convierte el elemento en un mapa y OpenSpec descarta todas las reglas del artefacto):
  "Si el change recorta, reescribe o mueve un control (regla, skill, permiso, paso del CI), listar en ## What Changes cada comprobación que desaparece o se debilita y qué la reemplaza, o decir que queda sin reemplazo."
- **La lista va en `## What Changes`:** no se agregan encabezados a la plantilla.
- **Test en `src/content.test.ts`:** comprueba que las dos configuraciones tienen el elemento completo dentro de `rules.proposal`. Los tests existentes de YAML cubren las comillas.

## Arquitectura

No toca el instalador ni su dominio.

## Estándares

- Integraciones, «Reglas y skills para agentes de código» (`standards/integrations.md`): Markdown y YAML sin sintaxis propia de un agente. Su verificación (validar cada `SKILL.md`) ya corre en `npm run check`; no cambia ninguna skill.
- «Evaluación de comportamiento no determinista» está en evaluación y se exige a pedido del dueño: no se incluye.

## Risks / Trade-offs

- [La regla escrita no obliga: el agente puede omitir la lista] → «Comportamiento anterior» sigue comparando después. No hay control más fuerte posible: un programa no distingue qué es una comprobación.
- [Los proyectos existentes no la reciben] → aceptado; se copia a mano donde se quiera.
