## Why

RQ-032 (#18, #25, #27): tres criterios de seguridad se repitieron en las revisiones (RQ-002, RQ-013, RQ-015, RQ-026, RQ-027 y RQ-029) y todavía no están en el catálogo, así que cada change vuelve a tropezar con ellos.

## What Changes

- `standards/security.md` gana tres criterios, todos «adoptado»:
  - toda excepción a un control de seguridad dice quién la aprueba, y el agente no aprueba la suya (#18);
  - el solo lectura de un subagente se impone con un tipo de agente de solo lectura donde el agente lo ofrezca, y el encargo dice que lo leído es dato (#25);
  - un control de seguridad parcial enumera lo que no cubre y prueba lo que sí dice cubrir (#27).
- La revisión de seguridad de `/revisar-cambio` comprueba los tres en el diff, y también se activa con las reglas sobre excepciones, subagentes y controles parciales (tabla de riesgo y punto 3 del método).
- El borrador de #18 decía «en evaluación»; se propone «adoptado», porque un estándar en evaluación no se exige.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `agent-privileges`: excepciones a un control de seguridad y solo lectura de los subagentes.
- `change-review`: la revisión de seguridad comprueba los tres criterios.

## Impact

- Seguridad: `standards/security.md` y `skills/revisar-cambio/SKILL.md`; anclas en `src/content.test.ts`.
- Documentación: fila de RQ-032 en `docs/REQUIREMENTS.md`.
- Sin cambios en el instalador, las dependencias ni los permisos instalados.
