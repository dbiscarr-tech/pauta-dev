## Context

El método pide `/clear` o `/compact` entre tareas o al pasar ~150K, pero no se cumple y el agente no ve su contexto. Claude Code compacta solo y su texto recomienda `auto` «para el mejor costo y rendimiento». El ajuste se guarda por modelo (`modelSettings.<modelo>.autoCompactWindow` en `settings.json`, o bajo `CLAUDE_CONFIG_DIR`); para Sonnet 5.5, `auto` equivale a 400K tokens. Diego lo fijó en `auto` el 2026-12-16. Un subagente o un cambio de modelo no hereda el valor.

## Goals / Non-Goals

**Goals:** que el agente compruebe, al empezar, el autocompact del modelo en uso y avise si está fijado en algo distinto de `auto`.

**Non-Goals:** código nuevo; cambiar el ajuste por su cuenta; hooks o `statusLine`; medir `auto` contra un valor menor (otro requerimiento, si hace falta).

## Decisions

- **D1. Solo verificar, sin comando ni medición.** Diego fija el valor con `/autocompact`; el agente lee el ajuste y avisa. Reemplaza las propuestas anteriores de `ia_dev contexto` y de una comparación `auto` contra `150000`.
- **D2. Valor recomendado: `auto`**, lo que Claude Code recomienda. Un valor distinto se avisa, sin imponer.
- **D3. Cuándo y quién:** al empezar una sesión de trabajo, no en cada mensaje, y solo la sesión principal; los subagentes no verifican (revisión C1).
- **D4. Si no puede leer el ajuste o la clave falta** (otro modelo sin entrada, otra ruta o formato), no dice nada: sin la clave rige `auto` y la verificación no debe estorbar (revisión C1).
- **D5. Lectura acotada:** lee solo `modelSettings` (por ejemplo con `jq '.modelSettings'`) y nunca imprime ni cita el resto del archivo, que puede tener tokens en `env` (revisión S1).

## Arquitectura

No aplica: no hay código de aplicación.

## Estándares

- **Seguridad, «Agentes de código»** (`~/.claude/standards/security.md`): solo lee los ajustes del propio usuario; no escribe.
- **Entrega, reglas para agentes** (`~/.claude/standards/integrations.md`): la regla va en `METODO.md`, con test de ancla en `src/content.test.ts`.
- No hay entrada del catálogo sobre autocompact; no se evaluó un estándar externo porque no hay ninguno aplicable.

## Risks / Trade-offs

- **El formato de los ajustes** de Claude Code puede cambiar: la verificación falla en silencio (D4) y la regla queda sin efecto, sin dañar nada.
- **Sin el ajuste rige `auto`**, así que el aviso sirve para detectar un valor menor, no la ausencia de la clave. Un autocompact desactivado en `/config` no se lee de ese archivo y no se verifica.
- **El costo sigue** si `auto` (400K) deja mucho contexto: es lo que mediría un requerimiento futuro.
