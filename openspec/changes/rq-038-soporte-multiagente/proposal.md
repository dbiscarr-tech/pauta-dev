## Why

RQ-038 (#44): la metodología se instala en siete agentes, pero parte de su texto solo funciona en Claude Code. El dueño pidió que lo nuevo y lo anterior sirvan con cualquier agente.

## What Changes

- El contenido instalado (reglas, catálogo, skills y plantillas) deja de citar rutas propias de Claude Code como si valieran en todos.
- Cada paso que use una función propia de un agente (subagentes, elegir modelo, navegador, `/clear`, autocompact, leer sesiones) dice qué hacer sin ella, o declara el límite.
- `/nuevo-proyecto` inicia OpenSpec para los agentes que se usen, no solo para Claude Code y Codex.
- El README lleva una tabla por agente y capacidad: funciona, con alternativa o no soportado, y si se probó o sale de la documentación.
- Un test de contenido impide que vuelva a entrar una referencia propia de Claude sin alternativa.

Fuera de alcance: agregar agentes; instalar permisos o subagentes donde hoy no se instalan; auditar sesiones de otros agentes.

## Capabilities

### New Capabilities

- `agent-portability`: el contenido instalado sirve en cualquier agente soportado y declara lo que no.

### Modified Capabilities

## Impact

- `global/`, `standards/`, `skills/`, `README.md`, `src/content.test.ts`.
- Necesidades: integraciones (reglas y skills para agentes de código). Sin dependencias nuevas.
- Cambia reglas y skills: lleva revisión de seguridad.
