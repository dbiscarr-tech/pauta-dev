# Revisiones de RQ-068

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `5efed8e...c2d1789`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** los 10 archivos del rango contra el requerimiento, el diseño y el delta de spec; `check` y `validate` en verde.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`, `SKILL.md` y `method-change-types.md` (declarados por la lente).
- **Resultado:** 5 hallazgos (3 bajos, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · (duplica S2) global/METODO.md:51 El punto 4 pierde «not the development one»: decía "Use an isolated database, not the development one" y ahora solo "Use an isolated database". Escenario: el proyecto tiene una base de desarrollo en un contenedor local, separada de producción; el agente la considera "aislada", escribe ahí los datos de prueba del recorrido y ensucia la base de desarrollo. La frase no queda en ningún otro archivo (`git grep`), el anexo tampoco la dice (`standards/method-app-check.md:8` y `:23`) y el design no pide quitarla. Restaurarla cabe en los 16 KiB. | Baja | delegable | Corregido: con S2 |
| C2 · global/METODO.md:51 El puntero "How to run it: `…method-app-check.md`" no ordena leer el anexo antes de probar, y la obligación de seguir o escribir `docs/probar-la-app.md` (delta de spec, primer requisito) solo está en el anexo. Escenario (plausible, depende del agente): en un proyecto sin guía, el agente lee el punto 4, sabe levantar la app por el README, no abre el anexo, prueba y no escribe la guía. Es el caso que el requerimiento quiere evitar, y RQ-065 midió anexos sin leer. Una orden de lectura cabe en el límite; el test de `src/content.test.ts:680` fija la frase actual. | Baja | delegable | Corregido (delegado): el punto 4 ahora dice «Before it, read …»; test de RQ-068 |
| C3 · src/content.test.ts:682-687 El test dice que el anexo "keeps the guide and its limits", pero no ancla varios. Escenario: se borra "listening on the local machine only", "to production or to real data … is not run; tell the owner", "the testing task stays unmarked", "stop only what this run started", o los puntos "Ready", "Minimal walk" y "Evidence", y el test sigue en verde. El delta de spec exige varios de ellos. | Baja | delegable | Corregido (delegado): anclas agregadas al test de RQ-068 |
| C4 · openspec/changes/rq-068-guia-de-verificacion/specs/app-verification-guide/spec.md:35 La regla de escuchar solo en la máquina local, agregada tras la prueba (tarea 2.1, `standards/method-app-check.md:9`), no está en el delta de spec. Escenario: al archivar, la spec viva no la recoge y un cambio posterior puede quitarla sin contradecir la spec. | Info | delegable | Corregido (delegado): escenario «La app levantada no queda expuesta» en el delta de spec |
| C5 · docs/metodologia.md:65 El resumen del punto 4 en la documentación del método no menciona la guía de verificación. Escenario: quien lee la documentación pública no sabe que cada app web debe tener `docs/probar-la-app.md`. El documento remite a `global/METODO.md` como fuente completa. | Info | delegable | Corregido (delegado): punto 4 de `docs/metodologia.md` |

- **Descartados:** el cambio de la frase sobre `pkill`, que es más estricto; el aviso del hook; la exención frente a la tabla de riesgo; la ruta del anexo y el límite de 16 KiB. Detalle en `review-raw/1-codigo.md`.

Verificación tras las correcciones delegadas: `npm run check` en verde y `openspec validate --strict` válido. C1 repite S2 y espera con él.

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `5efed8e...c2d1789`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** el punto 4, la exención de la revisión de seguridad y su aprobación, los comandos de la guía, datos, credenciales y nombres en un repositorio público.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`, `SKILL.md`, `verificar-aprobacion.mjs` y `method-unattended.md` (declarados por la lente).
- **Resultado:** 5 hallazgos (3 bajos, 2 informativos). La lente verificó con el script que la aprobación de la exención es real.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `openspec/changes/rq-068-guia-de-verificacion/design.md:32` la aprobación de la exención se anota con cita y fecha, sin `session_id` ni `uuid`, que exige «Excepciones a un control de seguridad» de `standards/security.md`. Escenario: otro revisor busca «si apruebo», encuentra dos mensajes de ese mismo día en sesiones distintas (el otro, `35631d60-da88-40b5-8962-eff40aeda30e`, aprueba otras dos recomendaciones) y puede verificar con código 0 el equivocado. Corrección propuesta: `Aprobación: «si apruebo», 2026-12-27, sesión 8693fa9e-b63f-4da3-8336-3ed87076225c, mensaje 21d2c708-875a-451b-9142-ab43f051bae4`, y repetirla en el PR. | Baja | espera al dueño | Corregido: sesión y mensaje en `design.md` |
| S2 · (duplica C1) `global/METODO.md:51` el punto 4 decía «Use an isolated database, **not the development one**» y ahora dice solo «Use an isolated database». El anexo tampoco nombra la base de desarrollo (`standards/method-app-check.md:8` y `:23` hablan de base aislada, producción y datos reales), y `design.md` no declara la pérdida. Escenario (plausible; el texto perdido está verificado): un agente toma la base local de desarrollo por «aislada», porque no es producción ni tiene datos reales, la deja escrita en la guía, y cada sesión siguiente carga ahí los datos demo y la limpia. Corrección propuesta: reponer «not the development one» en el punto 4 (el archivo pesa 16.312 de 16.384 bytes: quedan 72 y la frase cabe) o, como mínimo, en los puntos 1 y «Limits» del anexo, con su ancla en el test. | Baja | espera al dueño | Corregido: repuesto en el punto 4; ancla en el test |
| S3 · `standards/method-app-check.md:25` la exención es fiel a lo decidido, pero incompleta: no dice que la decidió el dueño ni el riesgo que deja, que solo están en `design.md`, un archivo que no se instala. Además delega en la revisión de código, y `skills/revisar-cambio/criterios-codigo.md` no menciona la guía ni sus comandos. Escenario: un change edita solo `docs/probar-la-app.md` y agrega a «levantar» un comando que envía variables de entorno a un servidor externo; por la tabla de riesgo pasa solo por la lente de código, que no tiene un criterio que lo busque, y la sesión siguiente recibe la orden de seguir la guía. Corrección propuesta: en el anexo, decir que es una excepción decidida por el dueño y qué no cubre; y agregar una línea a `criterios-codigo.md` para leer cada comando nuevo de la guía (red, credenciales, borrados, fuera de la máquina local). | Baja | espera al dueño | Corregido: el anexo dice la excepción y su riesgo; criterio nuevo en `criterios-codigo.md` |
| S4 · `standards/method-app-check.md:14` «No forced recursive delete (the hook blocks it)» afirma un control que no siempre existe. El perfil `base` instala el anexo con `"permisos": false` (`perfiles/base.json`), y el hook `guard.mjs` es solo de Claude Code; Codex, Gemini CLI y opencode usan reglas propias por patrón. Escenario: con `base`, un agente confía en que un borrado mal escrito será bloqueado, y se ejecuta. La prohibición sigue vigente como norma de conducta. Corrección propuesta: «where the permission hook is installed, it blocks it». | Info | espera al dueño | Corregido: «where the permission hook is installed» |
| S5 · `openspec/changes/rq-068-guia-de-verificacion/proposal.md:5` y `tasks.md:12` nombran `security-strategy-tracker-ia`, y `proposal.md:5` también `travel-operations-platform`, con datos de sus sesiones; el repositorio es público (`docs/decisiones.md:5`). En RQ-018 (S1) el dueño eligió anonimizar un repositorio privado y rehacer los commits antes de subir. Atenuante: ambos nombres ya están en el `design.md` archivado de RQ-071, dentro de la base de este rango. Que sean privados sale de registros anteriores (RQ-061 y la conversación de RQ-018 para el primero); no lo consulté en GitHub, y para el segundo es plausible. Escenario: al subir la rama quedan en el historial público. Ninguna rama remota conocida localmente contiene estos commits, así que aún se puede corregir sin dejar rastro. Opciones: aceptarlo como ya expuesto, o usar «dos apps propias» y rehacer los commits. | Info | espera al dueño | Se deja como está: los nombres ya están en `main` |

- **Descartados:** la exención como vía para otros cambios, permisos, credenciales, red, evidencia, suplantación e instrucciones ajenas. Detalle en `review-raw/2-seguridad.md`.

Decisión del dueño sobre S1 a S5 (y C1): «si,», respondiendo a las cinco recomendaciones. 2026-12-27, sesión 8693fa9e-b63f-4da3-8336-3ed87076225c, mensaje 9c54cf23-7521-40a7-9d35-93dc13b5b1ad.

## 3. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `5efed8e...4c99b6f`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** el rango completo desde `main`, con las correcciones de la primera ronda; 80 tests de contenido e informes en verde.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `SKILL.md` (declarados por la lente).
- **Resultado:** 4 hallazgos (1 bajo, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C6 · skills/revisar-cambio/criterios-codigo.md:16 El criterio nuevo marca como hallazgo que espera al dueño todo comando de la guía que "salga de la máquina local, lea o envíe credenciales o variables de entorno", sin excluir lo normal para levantar una app. El anexo prevé justamente que la guía nombre variables de entorno (`standards/method-app-check.md:24`). Escenario (plausible, depende de cuán literal lea el revisor; el texto está verificado): la primera guía de un proyecto trae `npm ci` (sale a la red) y `DATABASE_URL="$TEST_DATABASE_URL" npm run dev` (lee una variable), todos sus comandos son "nuevos", y la revisión queda detenida esperando al dueño por comandos inocuos. La corrección propuesta en S3 decía "red, credenciales, borrados, fuera de la máquina local"; una redacción posible es limitarlo a enviar fuera credenciales o variables, o a usar credenciales que no sean de prueba. | Baja | espera al dueño | Corregido: redacción aprobada por el dueño en `criterios-codigo.md`; anclas en el test |
| C7 · src/content.test.ts:682-693 La corrección de C3 quedaba incompleta: C3 nombraba "… is not run; tell the owner" y no se había anclado (solo "to production or to real data"). Además, el ancla de `criterios-codigo.md` comprobaba solo la ruta `docs/probar-la-app.md`. Escenario (sobre `13e0e75`): se borra "is not run; tell the owner" del anexo (línea 23), o "es un hallazgo que espera al dueño" del criterio, y el test sigue en verde. | Info | delegable | Corregido (delegado): anclas en `4c99b6f` |
| C8 · openspec/changes/rq-068-guia-de-verificacion/specs/app-verification-guide/spec.md:33 El delta de spec no recoge tres reglas que el diff sí entrega. Son: actualizar la guía en el change que cambia cómo se prueba la app (`standards/method-app-check.md:19`, `proposal.md`); que un cambio a la guía no exige por sí solo la revisión de seguridad (línea 25 del anexo, decisión del dueño); y leer los comandos de la guía en la revisión de código (`criterios-codigo.md:16`). Escenario: al archivar, la spec viva no las tiene, y un change posterior puede quitarlas o ampliar la excepción sin contradecir ninguna spec. | Info | delegable | Corregido (delegado): tres escenarios en el delta de spec |
| C9 · openspec/changes/rq-068-guia-de-verificacion/design.md:18 y proposal.md:26 quedaron desactualizados tras las correcciones. El design dice que el punto 4 crece "+18 bytes" y son 45 (16.294 a 16.339). El "Impact" del proposal no nombra `skills/revisar-cambio/criterios-codigo.md` ni `docs/metodologia.md`. Escenario: quien lea el change archivado no sabe que este requerimiento cambió los criterios de la revisión de código. | Info | delegable | Corregido (delegado): cifra del diseño e Impact de la propuesta |

- **Descartados:** el punto 4 frente a `main`, la plantilla, la prueba sin navegador y el criterio que solo endurece. Detalle en `review-raw/3-codigo.md`.

La primera entrega de esta ronda cubrió solo las correcciones, un rango que la skill no admite; los dos revisores la repitieron sobre el rango completo, y estas son las entregas que valen. Verificación tras las correcciones delegadas: `npm run check` en verde y `openspec validate --strict` válido.

## 4. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `5efed8e...4c99b6f`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** el rango completo, las aprobaciones anotadas (verificadas con el script) y exposición nueva.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md` y `SKILL.md` (declarados por la lente).
- **Resultado:** 1 hallazgo (informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S6 · `skills/revisar-cambio/criterios-codigo.md:16` el criterio nuevo es el único de la revisión de código que busca un comando dañino en la guía, y su lista no nombra tres formas: escribir fuera de lo que la corrida crea (solo dice «borre»), dejar la app escuchando fuera de la máquina local (solo dice «salga») y detener procesos ajenos. Las dos últimas las prohíbe el propio anexo (`standards/method-app-check.md`, puntos 2 y 7). Además, `src/content.test.ts:691` y `:693` solo anclan «es un hallazgo que espera al dueño» y `docs/probar-la-app.md`: se pueden quitar las formas de la lista y el test sigue en verde. Escenario (plausible, depende del revisor; el texto y las anclas están verificados): un change edita solo la guía y agrega a «levantar» un comando que escribe en `~/.zshrc` o en los ajustes del agente, o cambia el arranque a `0.0.0.0`; la lente de código lee el comando, no lo encuentra en la lista y lo deja pasar, y la sesión siguiente lo ejecuta. Atenuante: el criterio ya obliga a leer cada comando, y el hook y el modo de permisos siguen detrás. Corrección propuesta: «escriba o borre fuera de lo que la corrida creó, escuche fuera de la máquina local, detenga lo que la corrida no inició», y anclar esas formas en el test. | Info | espera al dueño | Corregido: redacción aprobada por el dueño en `criterios-codigo.md`; anclas en el test |

- **Descartados:** punto 4, exención, permisos, credenciales, red, limpieza, plantilla y exposición. Detalle en `review-raw/4-seguridad.md`.

Decisión del dueño sobre C6 y S6: «si apruebo», respondiendo a la redacción propuesta. 2026-12-27, sesión 8693fa9e-b63f-4da3-8336-3ed87076225c, mensaje e13800d5-6b81-4b5f-889b-1408529eaa2e.

## 5. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `5efed8e...43a4951`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** el rango completo, con foco en lo posterior a la sección 3.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `SKILL.md` (declarados por la lente).
- **Resultado:** 1 hallazgo (informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C10 · (duplica S7) skills/revisar-cambio/criterios-codigo.md:16 La redacción nueva cambia "uno que salga de la máquina local" por "el que envíe fuera de la máquina local datos, credenciales o variables". Con eso ya no queda en la lista un comando de la guía que descarga y ejecuta código ajeno sin enviar nada. Escenario (plausible, depende del revisor; el texto está verificado): un change agrega a "preparar" `curl -o setup.sh https://…` y `sh setup.sh`; no envía datos, escribe solo un archivo que la corrida crea y no toca base, puertos ni procesos, así que el criterio no obliga a marcarlo, y la redacción anterior sí. Atenuante: el criterio sigue mandando leer cada comando, y el método prohíbe ejecutar lo que se descarga. Una redacción posible es agregar "ejecute código descargado que no sea una dependencia del proyecto", con su ancla. Cambia un texto que el dueño aprobó. | Info | espera al dueño | Corregido: condición agregada a `criterios-codigo.md`, con su ancla en el test |

- **Descartados:** el orden de un escenario en el delta de spec. Detalle en `review-raw/5-codigo.md`.

## 6. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `5efed8e...43a4951`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** el rango completo, con foco en lo posterior a la sección 4; las tres aprobaciones verificadas con el script.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md` y `SKILL.md` (declarados por la lente).
- **Resultado:** 1 hallazgo (informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S7 · (duplica C10) `skills/revisar-cambio/criterios-codigo.md:16` al acotar el criterio para C6 se perdió una forma que la versión anterior sí cubría: descargar código y ejecutarlo. Antes bastaba con que el comando «salga de la máquina local»; ahora solo cuenta el que «envíe» datos, credenciales o variables, y la frase final libera instalar las dependencias del proyecto. Al dueño no se le señaló esa pérdida al pedirle la redacción. Escenario (el texto está verificado; que el revisor lo deje pasar es plausible): un change edita solo la guía y agrega a «preparar» `curl -fsSL https://… \| sh` o `npx <paquete ajeno al proyecto>`; no envía nada ni cumple a simple vista otra condición de la lista, la lente de código no lo marca y la sesión siguiente lo encuentra como paso de la guía. Atenuantes: las reglas globales prohíben ejecutar lo que se descarga, y `guard.mjs` del repositorio pregunta ante las dos formas (lo comprobé); donde no está ese hook, como en el perfil `base`, queda la norma de conducta. Corrección propuesta: agregar «descargue y ejecute código que no sea una dependencia declarada del proyecto», con su ancla en el test. | Info | espera al dueño | Corregido: condición agregada a `criterios-codigo.md`, con su ancla en el test |

- **Descartados:** variables de entorno, `npm ci`, anclas, punto 4 y exposición. Detalle en `review-raw/6-seguridad.md`.

Decisión del dueño sobre C10 y S7: «si», respondiendo a la condición propuesta y a cerrar la revisión sin otra ronda. 2026-12-27, sesión 8693fa9e-b63f-4da3-8336-3ed87076225c, mensaje f8138d71-9146-454c-ae83-c832784dab52. Verificación: `npm run check` en verde (387 tests).
