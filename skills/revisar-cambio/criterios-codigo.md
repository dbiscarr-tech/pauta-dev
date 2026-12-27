# Criterios de la revisión de código

Anexo de `/revisar-cambio` (paso 2). Las «Reglas», la tabla de riesgo y el cierre están en `SKILL.md`.

Buscar errores que produzcan un resultado incorrecto:
- lógica: condiciones invertidas o incompletas, bordes (vacío, cero, uno, límite), fechas y zonas horarias, montos y redondeo;
- datos: nulos, tipos que el lenguaje no controla (SQL, JSON, parámetros de URL), escrituras que no miran las filas afectadas, transacciones y carreras entre leer y escribir;
- contratos: un cambio de firma, de forma de respuesta o de error que rompe a quien lo llama, incluidos los tests y otras apps que usan el módulo;
- errores: excepciones tragadas, promesas sin `await`, mensajes internos mostrados al usuario;
- regresiones: comportamiento anterior que cambia sin que el requerimiento lo pida;
- tests: la lógica central y el comportamiento clave tienen tests que fallarían si el código estuviera mal;
- deprecaciones: una dependencia agregada o actualizada por el diff no está deprecada en el registro (`npm view <paquete>@<versión> deprecated`) y el diff no usa APIs `@deprecated`; es un hallazgo de severidad Baja si existe una alternativa («Avisos de deprecación» de `~/.claude/standards/delivery.md`).

Si el diff crea o cambia pantallas, agregar el criterio de UX: que cumpla la sección «Experiencia de uso» del `design.md` (el flujo de la tarea, las decisiones y datos por pantalla, los mensajes de error y los criterios cognitivos de WCAG que nombra). Una pantalla que pide más pasos o decisiones que las prometidas es un hallazgo de la revisión de código, de severidad Media, Baja o Info, con el conteo como escenario. Con pantallas, también los criterios de «Calidad percibida» de `~/.claude/standards/ui.md` (patrón y componentes de la app, a lo sumo una acción principal, los estados que la pantalla tiene con texto propio, textos reales en el idioma de la app, coherencia con la pantalla más parecida); una diferencia es un hallazgo de severidad Baja o Info (sube solo si rompe lo que promete el `design.md`), con la pantalla o el código como escenario. Sin pantallas en el diff, no aplica.

Si el diff crea o cambia la guía de verificación (`docs/probar-la-app.md`), leer cada comando nuevo o cambiado. Es un hallazgo que espera al dueño el que envíe fuera de la máquina local datos, credenciales o variables, use credenciales que no sean de prueba, escriba o borre fuera de lo que la corrida creó, deje la app escuchando fuera de la máquina local, detenga lo que la corrida no inició, descargue y ejecute código que no sea una dependencia declarada del proyecto o apunte a una base que no es aislada. Instalar las dependencias del proyecto no lo es por sí solo.

Aparte, y con menor prioridad: código repetido que ya existe en el proyecto o en el kit, y reglas de `~/.claude/standards/architecture.md` (capas, dominio sin infraestructura).
