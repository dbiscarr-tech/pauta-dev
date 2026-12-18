# Proposal

## Why

RQ-010 (#74). Del análisis de una metodología de «fábrica de software con IA» comparada con la nuestra (el mismo que dio RQ-009): `/revisar-cambio` ya revisa con otro modelo y clasifica los hallazgos, pero (1) hace las revisiones de código y de seguridad una tras otra en un solo contexto, sin decir cuándo conviene separarlas; (2) la profundidad de la revisión depende de una lista de disparadores repartida entre la «Definición de terminado» y la skill, sin una tabla que la fije; y (3) nada limita cuántas veces se corrige y se vuelve a revisar un hallazgo antes de pedirte a ti. Quien lo sufre es Diego, que recibe revisiones más lentas o más caras de lo necesario, o un agente dando vueltas sobre el mismo hallazgo; la tarea es que la profundidad de la revisión sea explícita, que las lentes independientes corran en paralelo solo cuando valen su costo en tokens (RQ-005) y que un hallazgo que no cede llegue a Diego.

## What Changes

- **Tabla de riesgo** en `skills/revisar-cambio/SKILL.md`: qué toca el diff → qué lentes se aplican (código siempre; seguridad con los disparadores de hoy; pantallas con «Experiencia de uso» y «Calidad percibida»). Fija la profundidad de la revisión; no decide merges (el merge sigue siendo de Diego).
- **Lentes en paralelo, opcional:** cuando el diff activa dos o más lentes y supera 400 líneas (sin contar el lockfile ni `openspec/`), el revisor las corre como subagentes de solo lectura con contexto limpio y consolida el resultado en un solo `review.md`. En un diff chico o de una sola lente se revisa en una pasada, para no releer el diff varias veces.
- **Tope de iteraciones:** un hallazgo delegable se corrige y se vuelve a pasar `check` hasta 2 veces; si sigue sin ceder, o la corrección exige elegir un comportamiento, queda «Pendiente» y se escala a Diego.
- Ajuste de una línea en el paso 3 de la «Definición de terminado» de `global/CLAUDE.md` y en `docs/metodologia.md`.
- Decisión registrada: la traza de modelo y prompt por tarea queda fuera de alcance (YAGNI) hasta que un cliente exija cumplimiento (ISO 27001, SOC 2); hoy ya se anota el modelo en la evidencia de `tasks.md`.
- Fuera de alcance: auto-merge, base vectorial como memoria, aprobador único, TDD estricto obligatorio, y los permisos por agente (RQ-002).

## Capabilities

### New Capabilities

### Modified Capabilities

- `change-review`: la profundidad de la revisión sale de una tabla de riesgo, las lentes pueden correr en paralelo y las correcciones delegadas tienen un tope de 2 intentos.

## Impact

- `skills/revisar-cambio/SKILL.md`, `global/CLAUDE.md` («Definición de terminado», punto 3), `docs/metodologia.md`, `docs/REQUIREMENTS.md` y `src/content.test.ts`.
- Necesidades del «Proceso en cada funcionalidad»: seguridad (la revisión de seguridad y su disparo) y entrega (la Definición de terminado). No toca API, datos, identidad, observabilidad, integraciones ni interfaz.
- No cambia lo que `ia_dev setup` instala salvo el texto de la skill y de `global/CLAUDE.md`; no toca `agentes/` (RQ-002).
