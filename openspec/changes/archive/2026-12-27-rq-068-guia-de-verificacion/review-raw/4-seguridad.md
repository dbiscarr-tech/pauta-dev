Rango: 5efed8e408f73f7373b81f1388b3bef28ebb268c..4c99b6f5c9fe499728fc838da13285d06ea81e31

**Modelo que responde:** Opus 5.6 (`claude-opus-5-6`), en contexto limpio respecto de quien implementó. Es el mismo revisor que entregó el informe anterior, limitado a las correcciones; este lo reemplaza. Implementó Claude Sonnet 5.6, según los `Co-Authored-By` de los 7 commits del rango. Independiente: sí (otro modelo). Modo sin pausas: no activado.

**Alcance:** los 15 archivos del rango (307 líneas añadidas, 3 borradas). La base coincide con `git merge-base main HEAD` y la cabeza con `HEAD`. Revisé:
- si el punto 4 de `METODO.md` pierde algún control frente a `main`;
- si la exención de la revisión de seguridad está aprobada, y declarada de forma fiel y completa;
- qué pasa con una guía cuyos comandos ejecutará otra sesión;
- credenciales, producción, datos reales y exposición de red;
- la línea nueva de la plantilla de `/nuevo-proyecto` y el criterio nuevo de `criterios-codigo.md`;
- si las correcciones de la primera ronda resuelven lo descrito, y si `4c99b6f` solo agrega anclas (sí: dos `assert` en `src/content.test.ts`).

**Aprobaciones del dueño** (las corrí yo en esta revisión, con el script de la skill instalada):
- Exención de la revisión de seguridad para la guía (`design.md:32`), sesión `8693fa9e-b63f-4da3-8336-3ed87076225c`, mensaje `21d2c708-875a-451b-9142-ab43f051bae4`: código 0. Imprime `verificado (2026-12-27T13:00:31.836Z); lee el mensaje y confirma que aprueba: «si apruebo»`. Aprueba. La pregunta que respondía la tomo de `review-raw/2-seguridad.md`; no la releí.
- Decisión sobre S1 a S5 y C1 (`review.md`, sección 2), misma sesión, mensaje `9c54cf23-7521-40a7-9d35-93dc13b5b1ad`: código 0. Imprime `verificado (2026-12-27T13:08:24.779Z); lee el mensaje y confirma que aprueba: «si,»`. Leí en la transcripción la pregunta anterior: «¿Apruebas las cinco recomendaciones: corregir S1 a S4 (C1 se cierra con S2) y dejar S5 como está?». Aprueba, y la nota de `review.md` es fiel.

**Estado de los hallazgos de la primera ronda:**
- S1: resuelto. `design.md:32` lleva cita, fecha, sesión y mensaje. Falta repetir la aprobación en el PR, que aún no existe (tarea 3.7).
- S2 (y C1): resuelto. `global/METODO.md:51` conserva «not the development one», como en `main`, con ancla en el test. El archivo pesa 16.339 de 16.384 bytes.
- S3: resuelto en lo pedido. El anexo dice que es una excepción que decidió el dueño y qué deja sin cubrir, y `criterios-codigo.md:16` tiene el criterio. Queda un borde, S6.
- S4: resuelto. Dice «where the permission hook is installed, it blocks it».
- S5: se deja como está por decisión del dueño. El motivo es cierto: hay coincidencias de los nombres en 3 archivos de `main`.

**Resultado:** 1 hallazgo (0 altos, 0 medios, 0 bajos, 1 informativo). S6 se mantiene; el rango completo no agrega ninguno desde S7.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S6 · `skills/revisar-cambio/criterios-codigo.md:16` el criterio nuevo es el único de la revisión de código que busca un comando dañino en la guía, y su lista no nombra tres formas: escribir fuera de lo que la corrida crea (solo dice «borre»), dejar la app escuchando fuera de la máquina local (solo dice «salga») y detener procesos ajenos. Las dos últimas las prohíbe el propio anexo (`standards/method-app-check.md`, puntos 2 y 7). Además, `src/content.test.ts:691` y `:693` solo anclan «es un hallazgo que espera al dueño» y `docs/probar-la-app.md`: se pueden quitar las formas de la lista y el test sigue en verde. Escenario (plausible, depende del revisor; el texto y las anclas están verificados): un change edita solo la guía y agrega a «levantar» un comando que escribe en `~/.zshrc` o en los ajustes del agente, o cambia el arranque a `0.0.0.0`; la lente de código lee el comando, no lo encuentra en la lista y lo deja pasar, y la sesión siguiente lo ejecuta. Atenuante: el criterio ya obliga a leer cada comando, y el hook y el modo de permisos siguen detrás. Corrección propuesta: «escriba o borre fuera de lo que la corrida creó, escuche fuera de la máquina local, detenga lo que la corrida no inició», y anclar esas formas en el test. | Info | espera al dueño | Pendiente |

**Descartados:**
- **Punto 4 frente a `main`:** no pierde nada. Mantiene la base aislada y «not the development one»; «no `pkill`» es más estricto que «no `pkill` by name», y «only what you started» cubre más que «the server you started». «Before it, read …» agrega una orden de lectura.
- **La exención como vía para otros cambios:** el anexo la limita («does not by itself») y la seguridad sigue exigida si el diff cumple otra condición del punto 3. Crear la guía obliga a nombrarla en las reglas del proyecto, así que esa primera vez el diff toca reglas.
- **La guía como fuente de permisos o de instrucciones ajenas:** el anexo dice que no da permisos ni relaja reglas, y manda no ejecutar y avisar ante una base no aislada, producción, datos reales o saltarse una regla. El diff no cambia el hook ni los permisos.
- **Credenciales y datos:** el anexo prohíbe los valores, pide datos inventados y usuarios de prueba. No vi credenciales en las líneas añadidas.
- **Exposición de red:** el anexo y el delta de spec piden escuchar solo en la máquina local.
- **Limpieza:** sigue sin admitir el borrado recursivo forzado, aunque no haya hook.
- **Plantilla `skills/nuevo-proyecto/plantillas/AGENTS.md:37`:** solo nombra la guía; no da permisos ni cambia los controles de las otras líneas.
- **`docs/metodologia.md:65` no dice «not the development one»:** tampoco lo dice en `main`; es un resumen que remite a `global/METODO.md`.
- **Límites declarados:** el anexo dice que es una norma de conducta, que nada comprueba que la guía exista o se haya ejecutado, y qué deja sin cubrir la exención.
- **Exposición por `review-raw/` y `review.md`:** los identificadores de sesión y de mensaje no dan acceso, y `standards/security.md` los exige. Los nombres de apps son los de S5, ya decidido.
- **Merge delegado, push a `main`, credenciales de producción, definiciones de subagentes, CI y dependencias:** el diff no los toca. No corrí `npm audit` porque no hay dependencias nuevas.
- **Suplantación:** `name: pauta-` aparece como definición solo en `agentes/claude-code/subagentes/`, la fuente del instalador.
- **Instrucciones ajenas en lo leído:** ninguna.

**Comprobaciones:** `node --test src/content.test.ts src/review-raw.test.ts` sobre `4c99b6f`, 80 tests en verde. No corrí `npm run check` completo ni `openspec validate`, ni repetí la prueba de la guía en la app (tarea 2.1). El árbol de trabajo está limpio. No edité archivos ni usé credenciales. Leí la transcripción local de la sesión `8693fa9e…` solo para ver la pregunta que respondió el dueño con «si,».

**Anexos leídos** (en `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`): `criterios-seguridad.md`, `plantilla-review.md` y `SKILL.md`. Ejecuté `verificar-aprobacion.mjs` sin leer su código. Del repositorio, como contexto: `proposal.md`, `design.md`, el delta de spec, `tasks.md`, `review.md`, `review-raw/2-seguridad.md`, la fila RQ-068, y partes de `standards/security.md` («Agentes de código», «Excepciones a un control de seguridad», «Solo lectura de los subagentes» y «Controles de seguridad parciales»). No leí `review-raw/1-codigo.md`.
