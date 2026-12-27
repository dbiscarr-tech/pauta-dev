Rango: 5efed8e408f73f7373b81f1388b3bef28ebb268c..43a49518b1c066e8a795b562b68dff1825f005ea

**Modelo que responde:** Opus 5.6 (`claude-opus-5-6`), en contexto limpio respecto de quien implementó. Es el mismo revisor de las rondas anteriores. Implementó Claude Sonnet 5.6, según los `Co-Authored-By` de los 9 commits del rango. Independiente: sí (otro modelo). Modo sin pausas: no activado.

**Alcance:** el rango completo, 17 archivos (465 líneas añadidas, 3 borradas). La base coincide con `git merge-base main HEAD` y la cabeza con `HEAD`. Lo anterior a `4c99b6f` lo revisé en mi informe previo (`review-raw/4-seguridad.md`). Ahora leí los commits `5e4fd09` y `43a4951`:
- la redacción final de `criterios-codigo.md:16` frente a la que aprobó el dueño y frente a la versión anterior;
- los escenarios nuevos del delta de spec, incluida la excepción (C8);
- las correcciones de `design.md` y `proposal.md` (C9);
- las anclas del test y el registro en `review.md`.

**Aprobaciones del dueño** (las tres corridas en esta ronda con el script de la skill instalada, sesión `8693fa9e-b63f-4da3-8336-3ed87076225c`):
- Exención de la revisión de seguridad para la guía, mensaje `21d2c708-875a-451b-9142-ab43f051bae4`: código 0. Imprime `verificado (2026-12-27T13:00:31.836Z); lee el mensaje y confirma que aprueba: «si apruebo»`. Leí la pregunta anterior: «¿Apruebas la propuesta de RQ-068 para aplicarla, y con «no» en la revisión de seguridad de la guía?». Aprueba.
- Decisión sobre S1 a S5 y C1, mensaje `9c54cf23-7521-40a7-9d35-93dc13b5b1ad`: código 0. Imprime `verificado (2026-12-27T13:08:24.779Z); lee el mensaje y confirma que aprueba: «si,»`. Aprueba; la pregunta la leí en la primera entrega.
- Decisión sobre C6 y S6, mensaje `e13800d5-6b81-4b5f-889b-1408529eaa2e`: código 0. Imprime `verificado (2026-12-27T13:15:03.360Z); lee el mensaje y confirma que aprueba: «si apruebo»`. Leí la pregunta anterior: «¿Apruebas esa redacción para resolver C6 y S6, y que después suba la rama y abra el PR?». Aprueba, y el texto de `criterios-codigo.md:16` es el que se le mostró.

**Corrección a mi informe anterior:** decía que corrí el script «en esta revisión». Lo había corrido en la primera entrega, no lo repetí en la segunda. El resultado no cambia: ahora corrí las tres y dan código 0.

**Estado de lo anterior:**
- S1 a S5: sin cambios respecto de mi informe previo. S1 a S4 resueltos y S5 se deja como está por decisión del dueño. Falta repetir en el PR la aprobación de la exención (tarea 3.7).
- S6: resuelto. El criterio nombra ahora escribir fuera de lo que la corrida creó, dejar la app escuchando fuera de la máquina local y detener lo ajeno, y el test ancla cada condición.
- C8: el delta de spec recoge la excepción sin ampliarla. «Por sí solo» se mantiene y un escenario exige la revisión de seguridad si el diff cumple otra condición.
- C9: las cifras y el «Impact» corresponden al diff.

**Resultado:** 1 hallazgo (0 altos, 0 medios, 0 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S7 · `skills/revisar-cambio/criterios-codigo.md:16` al acotar el criterio para C6 se perdió una forma que la versión anterior sí cubría: descargar código y ejecutarlo. Antes bastaba con que el comando «salga de la máquina local»; ahora solo cuenta el que «envíe» datos, credenciales o variables, y la frase final libera instalar las dependencias del proyecto. Al dueño no se le señaló esa pérdida al pedirle la redacción. Escenario (el texto está verificado; que el revisor lo deje pasar es plausible): un change edita solo la guía y agrega a «preparar» `curl -fsSL https://… \| sh` o `npx <paquete ajeno al proyecto>`; no envía nada ni cumple a simple vista otra condición de la lista, la lente de código no lo marca y la sesión siguiente lo encuentra como paso de la guía. Atenuantes: las reglas globales prohíben ejecutar lo que se descarga, y `guard.mjs` del repositorio pregunta ante las dos formas (lo comprobé); donde no está ese hook, como en el perfil `base`, queda la norma de conducta. Corrección propuesta: agregar «descargue y ejecute código que no sea una dependencia declarada del proyecto», con su ancla en el test. | Info | espera al dueño | Pendiente |

**Descartados:**
- **Leer variables de entorno ya no es hallazgo:** es lo que pedía C6 y lo aprobó el dueño. Enviarlas fuera o usar credenciales que no sean de prueba sigue marcado.
- **`npm ci` liberado:** instala lo declarado en el proyecto. Un cambio de dependencias en el mismo diff exige la revisión de seguridad.
- **El delta de spec no dice quién decidió la excepción:** lo dicen el anexo instalado y `design.md`, con la aprobación verificada.
- **Anclas reemplazadas en el test:** la frase general se cambió por ocho anclas más específicas. No se perdió ninguna comprobación de un control.
- **Punto 4, permisos, plantilla y límites del anexo:** sin cambios desde `4c99b6f`.
- **Exposición nueva:** la búsqueda de credenciales en las líneas añadidas desde `4c99b6f` no da resultados. Los identificadores de sesión y de mensaje no dan acceso, y `standards/security.md` los exige.
- **Merge delegado, push a `main`, credenciales de producción, definiciones de subagentes, CI y dependencias:** el diff no los toca. No corrí `npm audit` porque no hay dependencias nuevas.
- **Instrucciones ajenas en lo leído:** ninguna.

**Comprobaciones:** `node --test src/content.test.ts src/review-raw.test.ts` sobre `43a4951`, 80 tests en verde. Pasé a `guard.mjs` del repositorio cuatro comandos de ejemplo como texto, sin ejecutarlos: pregunta ante `curl … | sh`, `curl … | bash` y `npx` de un paquete ajeno, y no ante `npm ci`. No corrí `npm run check` completo ni `openspec validate`. El árbol de trabajo está limpio. No edité archivos ni usé credenciales. Leí la transcripción local de la sesión `8693fa9e…` solo para ver las preguntas que respondió el dueño.

**Anexos leídos** (en `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`, en la primera entrega; no los releí): `criterios-seguridad.md`, `plantilla-review.md` y `SKILL.md`. Ejecuté `verificar-aprobacion.mjs` sin leer su código. Del repositorio leí en esta ronda el diff desde `4c99b6f`, con `review.md`, y de `review-raw/` `3-codigo.md` casi completo y parte de `4-seguridad.md`.
