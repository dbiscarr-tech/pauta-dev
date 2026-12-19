## Context

Los adaptadores (`agentes/<id>/agente.json`) ya resuelven dónde se instala cada cosa. `src/domain/rewrite.ts` solo reescribe `~/.claude/standards/` y `~/.claude/products/`. Siguen apuntando a Claude: `~/.claude/CLAUDE.md` (catálogo y skills), la ruta de `sesiones.py` en `auditar-normas`, `/model`, `/clear`, `/compact`, el autocompact (`METODO.md` y `plantillas/config.yaml`) y `openspec init --tools claude,codex`. De los siete agentes, en este equipo solo está instalado Claude Code.

## Goals / Non-Goals

**Goals:** corregir el texto y dejar publicado el soporte real por agente.

**Non-Goals:** código nuevo en el instalador o adaptadores nuevos. Instalar otros agentes para probarlos.

## Decisions

- **Texto neutro, no una variante por agente.** Una sola fuente, como pide el catálogo. Donde haga falta, «Claude Code: …» entre paréntesis, que ya es la forma usada en `/revisar-cambio`.
- **No ampliar `rewrite.ts`.** Las referencias a las reglas pasan a «las reglas globales del agente»: no hay una ruta única que reescribir.
- **Los modelos siguen con su nombre** en «Defaults you can change» (son la elección del dueño), con una línea: un agente con otros modelos usa el de nivel equivalente y lo anota.
- **Verificación por documentación** para los agentes no instalados: documentación oficial con fecha, más `ia_dev setup` en un home desechable. Lo que falte probar va a `docs/verificacion.md`.
- **Guardia con test** en `src/content.test.ts`: fuera de `standards/` y `products/`, ninguna ruta `~/.claude/` en el contenido instalado salvo una lista explícita con su motivo.
- **Tamaño de las reglas:** Codex limita las reglas a 32 KiB junto con las del proyecto; `METODO.md` y `CLAUDE.md` suman 23.701 bytes. El cambio no los sube en más de 500 bytes.

- **Sin navegador, la prueba en la app la hace el dueño** y el requerimiento queda ⏸ hasta su resultado (decisión del dueño sobre C1).
- **Gemini CLI:** `/nuevo-proyecto` declara `AGENTS.md` en `.gemini/settings.json` (decisión del dueño sobre C2).

## Arquitectura

Solo contenido y un test; el dominio del instalador no cambia.

## Estándares

- Integraciones: «Reglas y skills para agentes de código» (`standards/integrations.md`), adoptado: una sola fuente y skills según Agent Skills.

## Risks / Trade-offs

- [La documentación de un agente no coincide con el producto] → la tabla dice que no se probó.
- [Una alternativa debilita un control] → lo prohíbe la spec y lo mira la revisión de seguridad.
