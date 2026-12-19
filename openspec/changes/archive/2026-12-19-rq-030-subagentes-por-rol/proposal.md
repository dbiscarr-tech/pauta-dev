# Proposal

## Why

RQ-030 (#21). Las herramientas, el modelo y el esfuerzo de quien revisa y de quien implementa hoy solo se piden en las reglas y en cada encargo. Una definición de subagente los fija en un archivo que Claude Code aplica.

## What Changes

- Dos definiciones de subagente para Claude Code, `pauta-revisor` y `pauta-implementador`, con sus herramientas, modelo y esfuerzo.
- `ia_dev setup` las instala en `<carpeta de Claude Code>/agents/`, con los perfiles `base` y `personal`.
- `/revisar-cambio` y «Delegation» del método piden esos tipos de subagente donde existan; en los demás agentes todo sigue igual.

## Capabilities

### New Capabilities

- `subagent-definitions`: qué definiciones de subagente instala `ia_dev setup` y qué fija cada una.

### Modified Capabilities

<!-- Ninguna: el modelo por lente (change-review) y el tipo de solo lectura (agent-privileges) no cambian de regla. -->

## Impact

- Archivos: `agentes/claude-code/`, `perfiles/`, `src/domain/`, `skills/revisar-cambio/SKILL.md`, `global/METODO.md`, `README.md`.
- Necesidades: integraciones (reglas y skills para agentes), seguridad (privilegios de agentes), entrega (contenido del paquete).
- Fuera de alcance: definiciones para otros agentes de código; adelgazar las reglas (RQ-031).
