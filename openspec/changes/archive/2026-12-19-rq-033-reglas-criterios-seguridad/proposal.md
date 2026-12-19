Tipo: metodología o contenido

# Proposal

## Why

RQ-033 (#30): RQ-032 adoptó en `standards/security.md` tres criterios (excepciones a un control, solo lectura de subagentes y controles parciales) y su revisión de seguridad (hallazgo S3) encontró cuatro reglas actuales que todavía no los cumplen.

## What Changes

El issue deja por resolver, en cada caso, si se corrige la regla o se declara quién aprueba. Esta propuesta recomienda lo siguiente; aprobarla es elegirlo.

- **Análisis o decisión sin revisión**: se corrige la regla. La revisión se omite solo si además el diff no cumple ninguna condición de la revisión de seguridad. Así nunca se omite un control de seguridad y no hace falta aprobador.
- **Revisión de seguridad sin contexto limpio**: se declara quién aprueba. El dueño, antes de la revisión, anotado en `design.md` o `review.md`. Sin esa aprobación la tarea de revisión queda sin marcar hasta que haya un contexto limpio. También en modo automático. La revisión de código no cambia.
- **Recorrido de `disenar-interfaz`**: se corrige la regla. El subagente pide el tipo de agente más restringido que tenga navegador y no tenga edición ni shell; donde no lo haya, la skill dice que es norma de conducta.
- **«Tools by role»**: se corrige la regla y se nombran los informes que escribe quien investiga.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `change-types`: cuándo se omite la revisión en análisis o decisión.
- `change-review`: aprobación de la revisión de seguridad sin contexto limpio e informes que puede escribir quien investiga.
- `agent-privileges`: la revisión de seguridad sin contexto limpio se pregunta en modo automático.
- `interface-design`: tipo de agente del subagente que recorre.

## Impact

- `global/METODO.md`, `skills/revisar-cambio/SKILL.md`, `skills/disenar-interfaz/SKILL.md`, `src/content.test.ts`.
- Necesidades: seguridad (excepciones y solo lectura de `standards/security.md`). Sin cambios de código del instalador ni dependencias.
- Los proyectos reciben las reglas nuevas al correr `ia_dev setup`.
