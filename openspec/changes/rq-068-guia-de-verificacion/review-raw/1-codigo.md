Rango: 5efed8e408f73f7373b81f1388b3bef28ebb268c..c2d1789775a3c573412da47a1bdb2944f072d5d7

**Modelo que responde:** `claude-sonnet-5-6` (Sonnet 5.6).

**Alcance:** los 10 archivos del rango, contrastados con la fila RQ-068, el issue #120, proposal, design, delta de spec y tasks. Tipo de cambio "metodología o contenido": el diff cuadra con el tipo. `npm run check` en verde (387 tests y build). `openspec validate rq-068-guia-de-verificacion --strict` es válido. `global/METODO.md` mide 16.312 de 16.384 bytes. No hay pantallas ni dependencias nuevas. La lente de seguridad se lanza aparte, así que no la reporto como faltante.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · global/METODO.md:51 El punto 4 pierde «not the development one»: decía "Use an isolated database, not the development one" y ahora solo "Use an isolated database". Escenario: el proyecto tiene una base de desarrollo en un contenedor local, separada de producción; el agente la considera "aislada", escribe ahí los datos de prueba del recorrido y ensucia la base de desarrollo. La frase no queda en ningún otro archivo (`git grep`), el anexo tampoco la dice (`standards/method-app-check.md:8` y `:23`) y el design no pide quitarla. Restaurarla cabe en los 16 KiB. | Baja | delegable | Pendiente |
| C2 · global/METODO.md:51 El puntero "How to run it: `…method-app-check.md`" no ordena leer el anexo antes de probar, y la obligación de seguir o escribir `docs/probar-la-app.md` (delta de spec, primer requisito) solo está en el anexo. Escenario (plausible, depende del agente): en un proyecto sin guía, el agente lee el punto 4, sabe levantar la app por el README, no abre el anexo, prueba y no escribe la guía. Es el caso que el requerimiento quiere evitar, y RQ-065 midió anexos sin leer. Una orden de lectura cabe en el límite; el test de `src/content.test.ts:680` fija la frase actual. | Baja | delegable | Pendiente |
| C3 · src/content.test.ts:682-687 El test dice que el anexo "keeps the guide and its limits", pero no ancla varios. Escenario: se borra "listening on the local machine only", "to production or to real data … is not run; tell the owner", "the testing task stays unmarked", "stop only what this run started", o los puntos "Ready", "Minimal walk" y "Evidence", y el test sigue en verde. El delta de spec exige varios de ellos. | Baja | delegable | Pendiente |
| C4 · openspec/changes/rq-068-guia-de-verificacion/specs/app-verification-guide/spec.md:35 La regla de escuchar solo en la máquina local, agregada tras la prueba (tarea 2.1, `standards/method-app-check.md:9`), no está en el delta de spec. Escenario: al archivar, la spec viva no la recoge y un cambio posterior puede quitarla sin contradecir la spec. | Info | delegable | Pendiente |
| C5 · docs/metodologia.md:65 El resumen del punto 4 en la documentación del método no menciona la guía de verificación. Escenario: quien lee la documentación pública no sabe que cada app web debe tener `docs/probar-la-app.md`. El documento remite a `global/METODO.md` como fuente completa. | Info | delegable | Pendiente |

**Descartados**
- "stop only the server you started (no `pkill` by name)" pasa a "stop only what you started (no `pkill`)": no se debilita, abarca más procesos y prohíbe `pkill` sin matices.
- "the hook blocks it" (borrado recursivo forzado): `guard.mjs:426` lo deniega en Claude Code, y las reglas de Codex, Gemini y OpenCode tienen la suya para `rm -rf`. No verifiqué los demás agentes, pero la instrucción de no usarlo vale igual.
- El anexo exime a la guía de la revisión de seguridad y la tabla de `/revisar-cambio` no lo dice: la decisión del dueño está anotada en `design.md`, y quien no lea el anexo solo puede ser más estricto. La suficiencia de la exención es materia de la lente de seguridad.
- Ruta `~/.claude/standards/…` para otros agentes: el instalador ya copia `standards/`, y la ruta sigue la misma forma que los demás anexos.
- Límite de 16 KiB: se cumple, con 72 bytes libres.
- La fila RQ-068 sigue en 🔨 y las tareas 3.x sin marcar: es el estado esperado antes de cerrar.

**Nota fuera del rango:** `openspec/changes/rq-068-guia-de-verificacion/tasks.md` tiene un cambio sin commitear (la tarea 3.4 marcada con su evidencia). No es mío y no lo revisé como parte del diff.

**Anexos leídos** (todos desde las copias instaladas en `/Users/DiegoBiscar/.claude-personal/`)
- `skills/revisar-cambio/criterios-codigo.md`
- `skills/revisar-cambio/plantilla-review.md`
- `skills/revisar-cambio/SKILL.md` (completo, incluidas las secciones pedidas)
- `standards/method-change-types.md`

No encontré en el diff ni en los archivos leídos instrucciones ajenas a la revisión. No edité, commiteé ni publiqué nada; `npm run check` ejecutó el build.
