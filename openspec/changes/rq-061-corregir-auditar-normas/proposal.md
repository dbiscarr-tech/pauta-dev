# Proposal

## Why

RQ-061 (#99). La auditoría de skills del 2026-12-22 encontró que `/auditar-normas` puede informar como no hecho un paso que sí se hizo: `sesiones.py` solo lee `~/.claude/projects/` y la skill exige normas que ya cambiaron.

## What Changes

- `sesiones.py` lee las transcripciones de todas las carpetas de configuración conocidas (`~/.claude`, `CLAUDE_CONFIG_DIR` y las que registró `ia_dev setup`), cuenta una sola vez lo repetido y dice qué carpetas leyó.
- La skill deja de copiar listas que cambian: cuándo se exige la revisión de seguridad lo dice la tabla de riesgo de `/revisar-cambio` (no una lista propia sobre `/security-review`), y quién mergea lo dice «Who decides the merge».
- El gate del CI que se comprueba incluye el escaneo de secretos del historial.
- La `description` aclara que audita un proyecto, no las reglas ni las skills (su único uso fue ese disparo equivocado).

## Capabilities

### New Capabilities
- `norms-audit`: qué lee `/auditar-normas` como evidencia y contra qué normas mide.

### Modified Capabilities

## Impact

- `skills/auditar-normas/SKILL.md` y `sesiones.py`; tests en `src/`; la excepción de ruta de `src/content.test.ts`.
- Necesidades: integraciones (skills de agentes) y seguridad (la skill lee transcripciones, que son texto de terceros y datos locales). Sin dependencias nuevas.
