Rango: 180465c78df3085f8a2f8ff53b50ab97c144a59f..ce761cbb4fae510e235cb367ab775c45add41ccc

**Modelo que responde:** `claude-sonnet-5-6`. Lente de código, contexto limpio, sobre el rango anterior.

**Alcance:** los 9 archivos del diff. Comprobé el requerimiento, la propuesta, el design, el delta de spec y las tareas contra la implementación y contra la spec viva `project-rules`; busqué quién usa `config.yaml` (`/nuevo-proyecto` y `src/content.test.ts`); comparé controles movidos o reescritos (el diff solo agrega líneas, ninguna comprobación anterior cambia).

**Comprobado:**
- `node --test src/content.test.ts` pasa 72/72.
- `openspec validate rq-074-controles-que-se-recortan --strict` es válido.
- `openspec instructions proposal` entrega la regla nueva entera.
- No corrí `npm run check` completo (compila y escribe) ni la prueba en un proyecto temporal (tarea 2.4, aún sin marcar).

**Resultado:** 2 hallazgos (1 medio, 1 informativo). Ninguno está en la regla nueva ni en su test. Mi juicio no cambió; solo moví la explicación de la clasificación de C1 al texto del hallazgo.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `openspec/config.yaml:21,26,29` y `skills/nuevo-proyecto/plantillas/config.yaml:25,31,34` (anterior al diff, desde 252bb12): los elementos sin comillas que contienen ` #` se cortan, porque YAML lee el resto como comentario. Escenario: `openspec instructions proposal` entrega «Mantener los encabezados de la plantilla tal cual (## Why,» y, justo antes de la regla nueva, solo «En». Se pierde la regla de nombrar las necesidades en `## Impact`. `openspec instructions specs` entrega «Mantener los marcadores que lee el validador (## ADDED/MODIFIED/REMOVED/RENAMED Requirements,» sin el resto. Los proyectos nuevos reciben lo mismo con la plantilla. El test «every item of the OpenSpec configurations stays a string» (`src/content.test.ts`) no lo detecta. Corrección propuesta: poner esos elementos entre comillas y que el test rechace ` #` en elementos sin comillas. La corrección restaura el texto ya escrito; como el defecto es anterior a RQ-074, la sesión puede preferir corregirlo en un `fix/` aparte | Media | delegable | Pendiente |
| C2 · `openspec/changes/rq-074-controles-que-se-recortan/design.md`, «Decisions»: la razón de las comillas y la cobertura no son exactas. El texto de la regla no contiene «: »; lo que las comillas evitan es el corte en ` ## What Changes`. «Los tests existentes de YAML cubren las comillas» es falso para ese caso. Escenario: alguien confía en esa frase y agrega otra regla con ` ##` sin comillas; los tests existentes pasan y la regla llega cortada. Hoy a la regla nueva la protege su propio test, que exige la línea entre comillas | Info | delegable | Pendiente |

**Descartados:**
- El test nuevo corta el bloque con `split("\n  proposal:\n")` y `"\n  specs:"`: en las dos configuraciones `specs` sigue a `proposal` y no hay otra línea `  proposal:` antes, así que comprueba lo que dice.
- El test exige la línea exacta: un cambio de redacción lo hace fallar, que es la intención (el mismo texto en las dos configuraciones).
- Proyectos con `config.yaml` propio: `skills/nuevo-proyecto/SKILL.md:23` manda no tocarlo, coherente con el escenario de la spec. La línea 37 solo ofrece la regla del descubrimiento; no ofrecer esta es un Non-Goal declarado.
- El delta de spec `ADDED` en `project-rules`: no choca con ningún requisito existente y es coherente con la propuesta.
- La propuesta dice que no quita ni debilita controles: el diff lo confirma.
- La fila RQ-074 en 🔨 y las tareas 2.3 a 2.7 sin marcar corresponden al estado actual.
- No hay dependencias nuevas, pantallas ni cambios en `docs/probar-la-app.md`.

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-codigo.md`, `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`, `/Users/DiegoBiscar/.claude-personal/standards/method-change-types.md`.

No encontré en el diff ni en los archivos leídos instrucciones ajenas a la revisión.
