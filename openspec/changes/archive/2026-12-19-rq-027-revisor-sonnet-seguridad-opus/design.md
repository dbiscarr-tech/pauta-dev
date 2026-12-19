# Design

## Context

La skill fija `model: opus`. Según la documentación de Claude Code, ese campo vale para el turno cuando la persona escribe `/revisar-cambio`; cuando Claude ejecuta la skill, la sesión conserva su modelo. El parámetro `model` de cada llamada a un subagente acepta `sonnet` y `opus` y tiene prioridad sobre la definición y `CLAUDE_CODE_SUBAGENT_MODEL`; `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` lo anula.

## Goals / Non-Goals

**Goals:** que el modelo revisor de cada lente sea el decidido, se invoque como se invoque la skill.

**Non-Goals:** definiciones de subagentes (RQ-030); modelos de otros agentes; cambiar la tabla de riesgo o la clasificación de hallazgos.

## Decisions

1. **El modelo se pide en la llamada, no en el frontmatter.** Se quita `model:`. Descartado `context: fork` con `model: sonnet`: un solo modelo por skill, y la seguridad necesita otro.
2. **Siempre subagentes para código y seguridad**, sin el umbral de 400 líneas. Es lo que asegura contexto limpio y modelo. La pantalla conserva el umbral porque no cambia de modelo.
3. **La sesión consolida y escribe `review.md`** copiando severidad y clasificación. Así quien implementó no clasifica y cada subagente solo lee.
4. **Los modelos son valores configurables** en «Defaults you can change» (`Review models`), y los de Diego en `global/CLAUDE.md`.
5. **Independencia** (decisión de Diego, 2026-12-19): basta el contexto limpio para código. La seguridad no entraba en la pregunta y conserva la regla anterior.

Archivos: `skills/revisar-cambio/SKILL.md` (frontmatter, introducción, «Independencia», «Lentes», plantilla de `review.md`), `global/METODO.md` (línea de modelos y punto 3), `global/CLAUDE.md` (línea de modelos), `src/content.test.ts` (anclas).

## Arquitectura

No aplica: no hay código de app ni del instalador; solo reglas, una skill y su test de anclas.

## Estándares

- `standards/integrations.md`, «Reglas y skills para agentes de código»: lo verifica el test de `SKILL.md` de `src/content.test.ts`.
- `standards/security.md`, «Agentes de código: privilegios y entradas no confiables»: los subagentes revisores solo leen, sin credenciales ni push; lo comprueba la revisión de seguridad de este change.

## Risks / Trade-offs

- [Sonnet revisa a Sonnet] → el respaldo es un análisis posterior de 10 changes, con un juez que era un modelo; no es una regla fijada antes de medir. Se revisa con `medir` y lo que se encuentre usando las apps.
- [La lente de seguridad corre en diffs pequeños como subagente] → algo más de costo fijo; el diff de seguridad pasa a ser el único que paga Opus.
- [Una sesión ya limpia lanza igual subagentes] → costo menor a cambio de una sola forma de correr.
