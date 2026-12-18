## Why

RQ-019 (#3), segunda parte. El método revisa cada pantalla, pero nadie diseña ni recorre la aplicación completa: los problemas de interfaz y navegación aparecen con la app ya entregada. Lo usa quien diseña una app, para que sus usuarios hagan sus tareas principales sin desvíos.

## What Changes

- Piloto: en una app que ya aplicó la regla de navegación, un agente sin contexto recorre las tareas principales de dos roles y se miden clics y desvíos, contra la línea base de su primera versión cuando existe. Los resultados van anónimos (`docs/piloto-interfaz.md`): este repositorio es público.
- Skill `/disenar-interfaz`: diseña la aplicación completa (tareas principales, mapa de lugares y vistas, pantallas de referencia, alternativas navegables) y la recorre con un agente sin contexto. Propone; decide el dueño.
- `standards/ui.md`: entrada de catálogo que dice cuándo se exige.

Decisiones del dueño (2026-12-17): proponer el resto de RQ-019 y avanzar sin detenerse a pedir aprobación; el merge sigue siendo suyo.

## Capabilities

### New Capabilities

- `interface-design`: diseño y recorrido de la interfaz de una aplicación completa.

### Modified Capabilities

## Impact

- Necesidades: interfaz; reglas y skills para agentes de código (integraciones).
- `skills/disenar-interfaz/`, `standards/ui.md`, `perfiles/`, `README.md`, `GUIA.md`, `src/content.test.ts`.
