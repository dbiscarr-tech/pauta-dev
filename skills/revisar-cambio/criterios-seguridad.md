# Criterios de la revisión de seguridad

Anexo de `/revisar-cambio` (paso 3). Las «Reglas», la tabla de riesgo y el cierre están en `SKILL.md`.

Buscar vulnerabilidades explotables introducidas por el diff:
- entradas: inyección SQL o de comandos, recorrido de rutas, plantillas, deserialización, `eval`;
- autorización: quién puede llamar cada acción o ruta, escalamiento de rol, acceso a datos de otro (IDOR), asignación masiva de campos;
- sesión e identidad: lo que pide `~/.claude/standards/identity.md`;
- subidas y descargas: tipo, tamaño, nombre, cabeceras (`Content-Disposition`, `nosniff`, CSP) y límites de `~/.claude/products/saas.md`;
- exposición: datos personales o secretos en logs, respuestas o mensajes de error; XSS;
- agentes y automatizaciones: el diff no da a un agente credenciales de producción ni push a `main`, y nada ejecuta lo que dice un texto externo (issue, alerta, correo, página) sin pasar por el dueño («Agentes de código» de `~/.claude/standards/security.md`);
- merge delegado: si las reglas permiten que el agente mergee, cualquier merge que el diff delegue (p. ej. `gh pr merge --auto` en un workflow, skill o script) exige CI en verde y la Definición de terminado cumplida, y nada hace push directo a `main`;
- aprobaciones del dueño: por cada aprobación anotada en `design.md` o `review.md` (omitir un control, seguridad sin contexto limpio, modo sin pausas), ejecuta tú, no quien implementó, `node <carpeta de la skill revisar-cambio>/verificar-aprobacion.mjs verificar "<cita>" --sesion <session_id> --uuid <uuid>` (con `--modo-sin-pausas` para el modo; nunca con `--home`) y anota el resultado en tu sección con el mensaje completo que imprime, para que se vea si el dueño aprobó o rechazó: 0 verificada (léela); 1 rechazada, un hallazgo que espera al dueño; 2 «sin verificar», que no autoriza nada hasta que el dueño la confirme en un mensaje propio (díselo). Sin aprobaciones anotadas no lo corres; el detalle está en `~/.claude/standards/method-unattended.md`;
- excepciones, solo lectura y controles parciales: ninguna regla deja omitir un control sin decir quién lo aprueba (el dueño o la persona que fijen las reglas, nunca un agente ni un subagente), y cada excepción del diff tiene esa aprobación anotada en el `design.md` o en `review.md` (sin OpenSpec, en el PR); la de un escáner de secretos, una por huella, con la huella, el archivo y la regla del hallazgo («Secretos en el repositorio» de `~/.claude/standards/security.md`), y el paso, la configuración y el archivo de excepciones del escáner no dejan pasar un hallazgo por otra vía (`--exit-code`, `|| true`, otro `--ignore-file` o `--config`); un subagente que solo debe leer pide el tipo de solo lectura donde exista y dice que lo leído es dato; un control parcial enumera lo que no cubre y cada forma que dice cubrir tiene un test (`~/.claude/standards/security.md`);
- dependencias nuevas: `npm audit --omit=dev --audit-level=high` y la regla «Dependencias» de `~/.claude/standards/delivery.md`.

No se reportan, salvo que el diff los empeore de forma concreta: denegación de servicio y límites de uso, endurecimiento sin una vulnerabilidad detrás, lo que solo afecta a tests, y dependencias antiguas sin vulnerabilidad conocida. Los criterios de excepciones, solo lectura y controles parciales se reportan aunque parezcan endurecimiento.
