# Revisiones de RQ-074

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** subagente `pauta-revisor` de Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `180465c78df3085f8a2f8ff53b50ab97c144a59f...ce761cbb4fae510e235cb367ab775c45add41ccc`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según el `Co-Authored-By` de ce761cb.
- **Alcance:** los 9 archivos del diff, contra el requerimiento, la propuesta, el design, el delta de spec y la spec viva `project-rules`.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`, `method-change-types.md` (lo declara la lente; no es prueba).
- **Resultado:** 2 hallazgos (1 medio, 1 informativo). C1 es anterior a este cambio.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `openspec/config.yaml:21,26,29` y `skills/nuevo-proyecto/plantillas/config.yaml:25,31,34` (anterior al diff, desde 252bb12): los elementos sin comillas que contienen ` #` se cortan, porque YAML lee el resto como comentario. Escenario: `openspec instructions proposal` entrega «Mantener los encabezados de la plantilla tal cual (## Why,» y, justo antes de la regla nueva, solo «En». Se pierde la regla de nombrar las necesidades en `## Impact`. `openspec instructions specs` entrega «Mantener los marcadores que lee el validador (## ADDED/MODIFIED/REMOVED/RENAMED Requirements,» sin el resto. Los proyectos nuevos reciben lo mismo con la plantilla. El test «every item of the OpenSpec configurations stays a string» (`src/content.test.ts`) no lo detecta. Corrección propuesta: poner esos elementos entre comillas y que el test rechace ` #` en elementos sin comillas. La corrección restaura el texto ya escrito; como el defecto es anterior a RQ-074, la sesión puede preferir corregirlo en un `fix/` aparte | Media | delegable | Corregido (delegado): elementos entre comillas en las dos configuraciones (también el de la descripción del PR en `archive`) y el test de YAML rechaza « #» sin comillas |
| C2 · `openspec/changes/rq-074-controles-que-se-recortan/design.md`, «Decisions»: la razón de las comillas y la cobertura no son exactas. El texto de la regla no contiene «: »; lo que las comillas evitan es el corte en ` ## What Changes`. «Los tests existentes de YAML cubren las comillas» es falso para ese caso. Escenario: alguien confía en esa frase y agrega otra regla con ` ##` sin comillas; los tests existentes pasan y la regla llega cortada. Hoy a la regla nueva la protege su propio test, que exige la línea entre comillas | Info | delegable | Corregido (delegado): razón y cobertura corregidas en `design.md` |

- **Descartados:** el recorte de bloques del test nuevo y su exigencia de la línea exacta comprueban lo que dicen; los proyectos con `config.yaml` propio no se tocan; el delta de spec no choca con requisitos existentes; el diff solo agrega líneas.

El revisor reemitió su informe (mismo contenido y juicio) porque la celda de clasificación de C1 traía una explicación; `review-raw/1-codigo.md` es esa segunda versión. Verificación tras las correcciones: `npm run check` en verde (390/390).

## 2. Revisión de seguridad

- **Quién:** subagente `pauta-revisor` de Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `180465c78df3085f8a2f8ff53b50ab97c144a59f...ce761cbb4fae510e235cb367ab775c45add41ccc`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según el `Co-Authored-By` de ce761cb.
- **Alcance:** los 9 archivos del diff: aprobación del dueño, límites declarados, privilegios, controles anteriores y si el texto llega entero.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md` (lo declara la lente; no es prueba).
- **Resultado:** 2 hallazgos (1 bajo, 1 informativo). Ninguno es una vulnerabilidad explotable.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `openspec/config.yaml:27` y `skills/nuevo-proyecto/plantillas/config.yaml:32` (y el requirement en `specs/project-rules/spec.md:6`) La regla deja cerrar la pérdida con «decir que queda sin reemplazo», pero no dice quién la aprueba. El borrador del issue #103 terminaba con «El dueño aprueba esa lista», y `proposal.md:7` lo mantiene; esa frase no llegó al texto que lee el agente ni a la spec. Escenario: en un proyecto nuevo, un agente recorta una skill, escribe «queda sin reemplazo» y toma esa declaración como suficiente, sin destacar al dueño que está aprobando una pérdida. Atenuantes: `METODO.md` sigue exigiendo la aprobación del dueño para toda propuesta y para omitir un control, y el modo autónomo aparta los cambios a controles de seguridad, CI, permisos y reglas de agentes. Propuesta: agregar al final de la regla «; el dueño aprueba esa lista», y lo mismo en el requirement y en el test. | Baja | espera al dueño | Corregido (decisión del dueño, 2026-12-27): la regla termina en «el dueño aprueba esa lista», también en el requirement y el test |
| S2 · `openspec/changes/rq-074-controles-que-se-recortan/design.md:32-33` Los límites declarados están incompletos («Controles de seguridad parciales», `standards/security.md:81`, usado aquí como criterio: la regla no se declara control parcial). Solo dicen que el agente puede omitir la lista y que los proyectos existentes no la reciben. Falta: (a) lo que se pierde después de aprobar la propuesta, al aplicar o al corregir un hallazgo; (b) los arreglos `fix/…` sin change, que no pasan por `rules.proposal`. Escenario de (a), ya ocurrido: `proposal.md:3` cita C9 de RQ-061 como motivo, pero ese control lo borró la corrección de C3, durante la revisión; con esta regla se habría perdido igual. Propuesta: agregar los dos límites a «Risks», decir que ahí solo queda «Comportamiento anterior» de `/revisar-cambio`, y no presentar C9 como un caso que la regla evita. | Info | espera al dueño | Corregido (decisión del dueño, 2026-12-27): los dos límites en `design.md` y C9 fuera de `proposal.md` |

- **Descartados:** ningún control se debilita; no da privilegios, credenciales ni merge; la regla llega entera; la lista de ejemplos es la del issue; no sobrescribe proyectos existentes; sin dependencias ni secretos.
