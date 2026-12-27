Rango: f4b46ddcc68b22bf7f2230f39a5d8acc65f1372f..63a692603d33fcea5bcc09c3e53f6d4e58268b4c

**Modelo que responde:** `claude-sonnet-5-6` (lente de código).

**Alcance:** los 11 archivos del diff, contra la fila RQ-069, `proposal.md`, `design.md`, el delta de spec, `tasks.md` y `evaluacion.md`. Comparé con las versiones anteriores de la skill, del anexo y de la spec, y busqué quién usa el texto (`global/METODO.md`, `method-unattended.md`, `method-autonomous.md`, `standards/README.md`, `src/content.test.ts`). `node --test src/content.test.ts` dio 69 de 69. `openspec validate rq-069-correcciones-en-controles --strict` es válido. No corrí `npm run check` completo porque escribe `dist`.

**Resultado:** 4 hallazgos (0 altos, 0 medios, 3 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `openspec/changes/rq-069-correcciones-en-controles/specs/change-review/spec.md:13` El requisito reescrito pierde obligaciones de la spec viva (`openspec/specs/change-review/spec.md:92`) que la propuesta no pide quitar: que el agente DEBE buscar en `openspec/changes/archive/` y en el change en curso, y señalárselo a Diego en la conversación. Queda solo «señalarlo», con la condición «algo ya corregido en otro `review.md` (archivado o en curso)». Tampoco fija el orden «el primero que sirva», que sí está en la propuesta, el design y el anexo. Escenario: al archivar, la spec reemplaza el requisito; un cambio posterior que quite la búsqueda del anexo, o una nota que solo deje el aviso en `review.md`, ya no contradice la spec. Corrección: restituir las dos obligaciones y decir «en este orden, el primero que sirva». | Baja | delegable | Pendiente |
| C2 · `skills/revisar-cambio/SKILL.md:27` «le propone un control (...). No crees el issue sin su aprobación»: se quitó «abrir un issue» y «el issue» queda sin antecedente. Escenario: un agente que actúa solo con la skill entiende que «proponer un control» es ofrecer escribir el test o el lint en la rama en curso, y que la prohibición no le aplica porque no hay issue; el anexo dice que se propone un issue. Corrección: «le propone un issue con un control». Ojo al tope: el archivo tiene 14.318 de 14.336 bytes (`src/content.test.ts:712`), quedan 18, así que hay que acortar algo en la misma línea. | Baja | delegable | Pendiente |
| C3 · `standards/method-feedback.md:8` El issue ahora puede ser un control que no es `estandar` (un test o lint en el repositorio de la app), pero las guardas que enumeran qué espera al dueño siguen nombrando solo `estandar`: `global/METODO.md:41`, `standards/method-unattended.md:10` («ask only for: ... creating an `estandar` issue») y `standards/method-autonomous.md:26`. Antes cubrían todo lo que este criterio podía crear. Escenario: en modo sin pausas, el agente lee «ask only for» y crea el issue del control sin preguntar. Lo atenúan la última frase del anexo, la skill y «publishing beyond the requirement's ... issue», que sigue reservado; por eso es Baja. La evaluación (caso 6) probó solo el texto del anexo, sin esas listas. | Baja | delegable | Pendiente |
| C4 · `standards/method-feedback.md:8` El design (`design.md:29`) da como mitigación «el borrador dice qué caso haría fallar; si no puede nombrarlo, no es un control». El anexo pide nombrar el caso, pero no dice la segunda parte. Escenario: ningún caso pasado hace fallar el control elegido y el agente lo propone igual en lugar de pasar al siguiente o a la regla. Corrección: añadir esa frase. | Info | delegable | Pendiente |

**Descartados:**
- La skill ya no remite a «Proceso en cada funcionalidad» de `standards/README.md`, que daba la etiqueta `estandar` y el repositorio. El anexo conserva la etiqueta y «the catalog's repository», y el repositorio sigue en `standards/README.md:48` y en `skills/evaluar-estandares/SKILL.md:45`. No encontré un escenario concreto de fallo.
- «Si no hay repetición, no propongas nada» se conserva en la skill y en la spec (escenario «Corrección nueva»).
- La búsqueda en `archive/` y en el change en curso, y el aviso al dueño, se conservan en el anexo y en la skill. La pérdida es solo en la spec (C1).
- Las anclas nuevas (`src/content.test.ts:310-311`) fallarían sin el texto nuevo. «without the owner's approval» no coincide con la viñeta de «Usage observation», que dice «only with the owner's approval».
- La ruta `~/.claude/standards/method-feedback.md` de la skill sigue la forma que ya usan las demás referencias.
- `docs/metodologia.md:55` y la fila RQ-069 en 🔨 coinciden con el change.
- El tipo «metodología o contenido» cuadra con el diff. Las tareas 3.3 a 3.7 están pendientes, como corresponde antes de la revisión.
- La lente de seguridad que pide la tabla de riesgo se lanzó aparte según el encargo, así que no la reporto como faltante.

No encontré en el diff ni en los archivos leídos instrucciones ajenas a la revisión.

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-codigo.md`, `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md` y `/Users/DiegoBiscar/.claude-personal/standards/method-change-types.md`.
