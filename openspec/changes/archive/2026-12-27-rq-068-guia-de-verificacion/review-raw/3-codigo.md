Rango: 5efed8e408f73f7373b81f1388b3bef28ebb268c..4c99b6f5c9fe499728fc838da13285d06ea81e31

**Modelo que responde:** `claude-sonnet-5-6` (Sonnet 5.6), en contexto limpio.

**Alcance:** el rango completo desde el merge-base con `main` (7 commits). Son el anexo `standards/method-app-check.md`, `global/METODO.md`, la plantilla `AGENTS.md` de `/nuevo-proyecto`, `criterios-codigo.md`, `docs/metodologia.md`, `docs/REQUIREMENTS.md`, `src/content.test.ts` y el change completo. Se contrastan con la fila RQ-068, el proposal, el design, el delta de spec y las tasks. El tipo es metodología o contenido y el diff cuadra con él. Sin pantallas ni dependencias. La lente de seguridad se lanza aparte.

**Comprobaciones**
- `node --test src/content.test.ts src/review-raw.test.ts`: 80 de 80 en verde.
- `openspec validate rq-068-guia-de-verificacion --strict`: válido.
- `git diff --check`: sin avisos. El árbol sigue limpio.
- `global/METODO.md` pasa de 16.294 a 16.339 bytes, de un máximo de 16.384.
- No corrí `npm run check` completo en esta vuelta.

**Resultado:** 4 hallazgos (1 bajo, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C6 · skills/revisar-cambio/criterios-codigo.md:16 El criterio nuevo marca como hallazgo que espera al dueño todo comando de la guía que "salga de la máquina local, lea o envíe credenciales o variables de entorno", sin excluir lo normal para levantar una app. El anexo prevé justamente que la guía nombre variables de entorno (`standards/method-app-check.md:24`). Escenario (plausible, depende de cuán literal lea el revisor; el texto está verificado): la primera guía de un proyecto trae `npm ci` (sale a la red) y `DATABASE_URL="$TEST_DATABASE_URL" npm run dev` (lee una variable), todos sus comandos son "nuevos", y la revisión queda detenida esperando al dueño por comandos inocuos. La corrección propuesta en S3 decía "red, credenciales, borrados, fuera de la máquina local"; una redacción posible es limitarlo a enviar fuera credenciales o variables, o a usar credenciales que no sean de prueba. | Baja | espera al dueño | Pendiente |
| C7 · src/content.test.ts:682-693 La corrección de C3 quedaba incompleta: C3 nombraba "… is not run; tell the owner" y no se había anclado (solo "to production or to real data"). Además, el ancla de `criterios-codigo.md` comprobaba solo la ruta `docs/probar-la-app.md`. Escenario (sobre `13e0e75`): se borra "is not run; tell the owner" del anexo (línea 23), o "es un hallazgo que espera al dueño" del criterio, y el test sigue en verde. | Info | delegable | Pendiente |
| C8 · openspec/changes/rq-068-guia-de-verificacion/specs/app-verification-guide/spec.md:33 El delta de spec no recoge tres reglas que el diff sí entrega. Son: actualizar la guía en el change que cambia cómo se prueba la app (`standards/method-app-check.md:19`, `proposal.md`); que un cambio a la guía no exige por sí solo la revisión de seguridad (línea 25 del anexo, decisión del dueño); y leer los comandos de la guía en la revisión de código (`criterios-codigo.md:16`). Escenario: al archivar, la spec viva no las tiene, y un change posterior puede quitarlas o ampliar la excepción sin contradecir ninguna spec. | Info | delegable | Pendiente |
| C9 · openspec/changes/rq-068-guia-de-verificacion/design.md:18 y proposal.md:26 quedaron desactualizados tras las correcciones. El design dice que el punto 4 crece "+18 bytes" y son 45 (16.294 a 16.339). El "Impact" del proposal no nombra `skills/revisar-cambio/criterios-codigo.md` ni `docs/metodologia.md`. Escenario: quien lea el change archivado no sabe que este requerimiento cambió los criterios de la revisión de código. | Info | delegable | Pendiente |

**Sobre C7:** ya está atendido en `4c99b6f`. Ese commit ancla "is not run; tell the owner" en el anexo y "es un hallazgo que espera al dueño" en `criterios-codigo.md`. Ambas frases aparecen una sola vez en su archivo (líneas 23 y 16), así que borrarlas ahora rompe el test. Las líneas 682-693 citadas incluyen las anclas nuevas.

**Correcciones de la primera ronda comprobadas**
- **C1/S2:** "not the development one" está repuesto en el punto 4 y tiene ancla.
- **C2:** el punto 4 ordena "Before it, read …" y el test lo fija.
- **C3:** completa con `4c99b6f`.
- **C4:** el escenario de escuchar solo en la máquina local está en el delta de spec.
- **C5:** `docs/metodologia.md` nombra la guía.
- **S1:** `design.md` anota la sesión y el mensaje. No verifiqué la aprobación contra la transcripción; eso es de la lente de seguridad.
- **S3 y S4:** el anexo dice la excepción, su riesgo y la condición del hook.
- **S5:** queda "Se deja como está" con su razón.
- Las filas C y S de `review.md` cuadran con `review-raw/` en severidad y clasificación (test en verde).

**Descartados**
- **Punto 4 frente a `main`:** "no `pkill`" y "only what you started" son más estrictos que "only the server you started (no `pkill` by name)". No se pierde ningún control.
- **Plantilla `AGENTS.md`:** la línea de la guía queda en la lista de una app web y concuerda con el anexo.
- **Fila RQ-068:** pasa de 📋 a 🔨, el estado esperado. Las tareas 3.3 y 3.5 a 3.7 siguen sin marcar.
- **Sin navegador:** "Run it whole" es compatible con la regla ⏸, porque el paso que no se pudo correr se dice y la tarea queda sin marcar.
- **README y `standards/README.md`:** no listan los anexos `method-*` uno a uno, así que no falta una fila.
- **Criterio nuevo y `SKILL.md`:** manda "espera al dueño" para una categoría que las «Reglas» no listan. Solo endurece.
- **Evidencia de la tarea 3.4:** es de `c2d1789`. Las correcciones no agregan ni renombran archivos instalados.
- **Cifras de `tasks.md`:** los 16.312 bytes y los 387 tests son evidencia del momento de cada tarea.
- **PR:** la repetición de la aprobación (S1) queda para cuando exista.

No encontré en el diff ni en los archivos leídos instrucciones ajenas a la revisión.

**Anexos leídos**, desde `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`:
- `criterios-codigo.md`
- `plantilla-review.md`
- `SKILL.md` (completo)
