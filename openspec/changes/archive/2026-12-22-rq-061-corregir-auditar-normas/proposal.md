# Proposal

## Why

RQ-061 (#99). `/auditar-normas` repite en prosa casi todas las normas, se atrasa cuando cambian, repite lo que ya controla el CI y solo consta un uso, disparado por error. Además `sesiones.py` solo lee `~/.claude/projects/`, así que puede informar como no hecho lo que sí se hizo.

Decisión de Diego (2026-12-22): reducirla a las tres comprobaciones que nada más cubre.

## What Changes

- La skill comprueba solo: (1) que los pasos declarados en un PR o `review.md` se hicieron, según las sesiones; (2) que issues y tablero cuadren con `docs/REQUIREMENTS.md`; (3) que el agente haga lo mismo en todos los proyectos.
- Qué pasos exigir se lee de las reglas vigentes y de la tabla de riesgo de `/revisar-cambio`, sin copiarlos.
- **Se quitan:** ramas y commits, OpenSpec y estándares, correr el gate en un worktree, búsqueda de seguridad y permisos en el código, venta como servicio, arquitectura, interfaz, módulos compartidos, idioma, marcas y pendientes olvidados.
- `sesiones.py` lee todas las carpetas de configuración conocidas, cuenta una vez lo repetido y dice cuáles leyó.
- El nombre no cambia; la `description` dice las tres comprobaciones y que no audita las reglas ni las skills.
- Las reglas y estándares que daban por hecho lo quitado se ajustan (METODO.md, `standards/delivery.md`).

## Capabilities

### New Capabilities
- `norms-audit`: qué comprueba `/auditar-normas` y con qué evidencia.

### Modified Capabilities
- `change-review`: «Roles de los subagentes» deja de nombrar el árbol temporal de `/auditar-normas`.

## Impact

- `skills/auditar-normas/`, `global/METODO.md`, `standards/delivery.md`, `README.md`, `docs/modulos.md`, `docs/uso.md` y tests en `src/`.
- Necesidades: integraciones (skills de agentes), seguridad (transcripciones: texto de terceros y datos locales) y entrega (verificación de tres entradas del catálogo). Sin dependencias nuevas.
