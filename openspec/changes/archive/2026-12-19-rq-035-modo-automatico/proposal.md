# Proposal

## Why

RQ-035 (#33). El dueño: «anota un modo automático, para que avance, y solo pregunte lo crítico». Sigue de RQ-034: hoy el agente todavía espera por hallazgos de seguridad menores y la política de permisos pregunta en cada `git push`.

## What Changes

- `global/METODO.md`: modo automático. Se activa solo cuando el dueño lo pide en su mensaje y vale para ese requerimiento. El agente avanza hasta el PR y pregunta solo lo crítico.
- La aprobación de la propuesta de OpenSpec **sigue esperando** (decisión del dueño, 2026-12-19).
- En modo automático, los hallazgos de seguridad Medios, Bajos e Info que no exigen elegir una regla se corrigen sin esperar; los Altos y Críticos esperan.
- `skills/revisar-cambio`: clasifica según el modo.
- Claude Code: la política deja de pedir confirmación para `git push` de ramas `feat/` y `fix/` a `origin`. **Vale siempre, con o sin modo automático**: el hook no sabe en qué modo está la sesión.
- El merge sigue siendo del dueño. No cambian opencode, Codex ni Gemini CLI, ni las preguntas por los `gh` que escriben.

## Capabilities

### New Capabilities

### Modified Capabilities

- `agent-privileges`: agrega el modo automático.
- `change-review`: qué hallazgos de seguridad se corrigen sin esperar.
- `agent-permissions`: push de ramas en Claude Code.

## Impact

- `global/METODO.md`, `skills/revisar-cambio/SKILL.md`, `agentes/claude-code/permisos/hooks/guard.mjs`, `README.md`, `GUIA.md` y sus tests.
- Necesidades: seguridad (permisos y privilegios del agente) y entrega (qué instala `setup`).
- Revierte en Claude Code parte de RQ-029 y RQ-034: un push a una rama de trabajo ya no se detiene.
