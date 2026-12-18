---
name: revisar-cambio
description: Revisa el diff de un change, sin corregir nada, con los criterios de revisión de código (errores de lógica, contratos rotos, regresiones) y, si toca autenticación, permisos, acciones del servidor, subidas o descargas, rutas sin sesión, dependencias, o reglas, skills, permisos de agentes o automatizaciones que leen texto de terceros, también con los de seguridad. Verifica cada hallazgo con un escenario concreto y escribe el resultado en review.md del change, con qué agente revisó y una columna para la decisión del dueño. Sirve a cualquier agente de código. Usar en el paso de revisión de la «Definición de terminado», o cuando el dueño pida revisar un change o una rama.
argument-hint: '[base...cabeza] (por defecto, main...HEAD)'
model: opus
---

# /revisar-cambio

La revisión formal de la «Definición de terminado» (punto 3 de `~/.claude/CLAUDE.md`), escrita para que la haga cualquier agente y quede en el repositorio con el mismo formato. Debe hacerla un agente o un modelo distinto del que implementó, en contexto limpio. En Claude Code corre con Opus (`model: opus`), mientras que la implementación va normalmente con Sonnet.

**Independencia**, en este orden de preferencia: otro agente de código con la skill instalada (Codex, opencode) o una sesión nueva con otro modelo; un subagente con otro modelo que el que implementó; un subagente con contexto limpio pero el mismo modelo («parcial»); y solo si no hay otro, la misma sesión («no»). En «no» se lo dices al dueño en el chat y **no se delega nada**: el revisor propone la corrección de cada hallazgo en `review.md` y todos quedan «espera al dueño». En «parcial» la delegación vale, pero `auditar-normas` lo informa.

## Reglas
- **Solo revisa.** No corrige código ni tests: escribe `review.md`, clasifica cada hallazgo y lo muestra en el chat. Corrige quien implementó, según la clasificación.
- **El revisor clasifica.** Cada hallazgo lleva «delegable» o «espera al dueño». Es **delegable** un hallazgo de la revisión de código de severidad Media, Baja o Info cuya corrección no exige elegir un comportamiento. **Espera al dueño** todo hallazgo Alta o Crítica, todo hallazgo de la revisión de seguridad (de cualquier severidad) y los que exigen elegir un comportamiento o una regla de negocio que el requerimiento y el `design.md` no definen. Ante la duda, espera al dueño.
- **Cada hallazgo, verificado.** Con archivo y línea, y un escenario concreto (entrada o estado → resultado incorrecto). Lo que no se pudo confirmar leyendo el código o corriendo un test se marca «plausible» o se descarta. Nada de hallazgos genéricos («falta validar», «podría fallar»).
- **Contra lo pedido.** El diff se contrasta con el requerimiento, el `design.md`, el delta de spec y las reglas de `~/.claude/standards/` que nombra el design; no con gustos.
- **Comportamiento anterior.** Todo control que el diff mueve o reescribe se compara con su versión anterior: ninguno se pierde ni se debilita.

## Profundidad de la revisión (tabla de riesgo)
Fija qué lentes se aplican según lo que toca el diff; las filas se suman. No decide merges: los decide quien fija «Who decides the merge» en «Defaults you can change» de las reglas del método, también con riesgo bajo y sin hallazgos.

| El diff toca | Lentes |
|---|---|
| Solo documentación que no es regla, skill ni permiso de agentes | Código |
| Código o configuración sin lo de las filas siguientes | Código |
| Pantallas | Código y pantallas (criterios de UX y «Calidad percibida» del final del paso 2) |
| Autenticación, permisos, acciones del servidor, subidas o descargas, rutas sin sesión, dependencias, o reglas, skills, permisos de agentes o automatizaciones que leen texto de terceros | Código y seguridad (paso 3) |

**Lentes en paralelo (opcional).** Si el diff activa dos o más lentes y supera 400 líneas cambiadas (añadidas más borradas, según `git diff --numstat`, sin contar `package-lock.json` ni `openspec/`), el revisor puede correr cada lente como un subagente de solo lectura, con contexto limpio y el modelo del revisor, y consolidar sus resultados en un solo `review.md` con la numeración de siempre (C y S; los hallazgos de la lente de pantallas van en C, con severidad Media, Baja o Info) y sin hallazgos duplicados. Cada lente solo lee y propone; ninguna edita código, tests ni `review.md`. Con menos líneas, o con una sola lente, se revisa en una pasada: cada lente vuelve a leer el diff y cuesta tokens.

## Pasos

### 1. Preparar
- Diff: el rango del argumento o `main...HEAD` (`git diff --stat` y luego `git diff`). Anotar el commit de la cabeza.
- Contexto: `CLAUDE.md` del proyecto, la fila del requerimiento en `docs/REQUIREMENTS.md`, y del change de OpenSpec el `proposal.md`, el `design.md`, el delta de spec y el `tasks.md`.
- Tipo del change: `Tipo:` del `proposal.md` o `Tipo de proyecto` del `CLAUDE.md` (app web si no hay). Revisar el diff con el gate y el «probado en…» de ese tipo en «Change types»; si el diff no cuadra con el tipo declarado (p. ej. código de app en un change de análisis), es un hallazgo.
- Quién llama al código cambiado (búsqueda por nombre) y sus tests.

### 2. Revisión de código
Buscar errores que produzcan un resultado incorrecto:
- lógica: condiciones invertidas o incompletas, bordes (vacío, cero, uno, límite), fechas y zonas horarias, montos y redondeo;
- datos: nulos, tipos que el lenguaje no controla (SQL, JSON, parámetros de URL), escrituras que no miran las filas afectadas, transacciones y carreras entre leer y escribir;
- contratos: un cambio de firma, de forma de respuesta o de error que rompe a quien lo llama, incluidos los tests y otras apps que usan el módulo;
- errores: excepciones tragadas, promesas sin `await`, mensajes internos mostrados al usuario;
- regresiones: comportamiento anterior que cambia sin que el requerimiento lo pida;
- tests: la lógica central y el comportamiento clave tienen tests que fallarían si el código estuviera mal;
- deprecaciones: una dependencia agregada o actualizada por el diff no está deprecada en el registro (`npm view <paquete>@<versión> deprecated`) y el diff no usa APIs `@deprecated`; es un hallazgo de severidad Baja si existe una alternativa («Avisos de deprecación» de `~/.claude/standards/delivery.md`).

Si el diff crea o cambia pantallas, agregar el criterio de UX: que cumpla la sección «Experiencia de uso» del `design.md` (el flujo de la tarea, las decisiones y datos por pantalla, los mensajes de error y los criterios cognitivos de WCAG que nombra). Una pantalla que pide más pasos o decisiones que las prometidas es un hallazgo de la revisión de código, de severidad Media, Baja o Info, con el conteo como escenario. Con pantallas, también los criterios de «Calidad percibida» de `~/.claude/standards/ui.md` (patrón y componentes de la app, a lo sumo una acción principal, los estados que la pantalla tiene con texto propio, textos reales en el idioma de la app, coherencia con la pantalla más parecida); una diferencia es un hallazgo de severidad Baja o Info (sube solo si rompe lo que promete el `design.md`), con la pantalla o el código como escenario. Sin pantallas en el diff, no aplica.

Aparte, y con menor prioridad: código repetido que ya existe en el proyecto o en el kit, y reglas de `~/.claude/standards/architecture.md` (capas, dominio sin infraestructura).

### 3. Revisión de seguridad
Solo si el diff toca autenticación, permisos, acciones del servidor, subidas o descargas, rutas sin sesión, dependencias, o reglas, skills, permisos de agentes o automatizaciones que leen texto de terceros. Buscar vulnerabilidades explotables introducidas por el diff:
- entradas: inyección SQL o de comandos, recorrido de rutas, plantillas, deserialización, `eval`;
- autorización: quién puede llamar cada acción o ruta, escalamiento de rol, acceso a datos de otro (IDOR), asignación masiva de campos;
- sesión e identidad: lo que pide `~/.claude/standards/identity.md`;
- subidas y descargas: tipo, tamaño, nombre, cabeceras (`Content-Disposition`, `nosniff`, CSP) y límites de `~/.claude/products/saas.md`;
- exposición: datos personales o secretos en logs, respuestas o mensajes de error; XSS;
- agentes y automatizaciones: el diff no da a un agente credenciales de producción ni push a `main`, y nada ejecuta lo que dice un texto externo (issue, alerta, correo, página) sin pasar por el dueño («Agentes de código» de `~/.claude/standards/security.md`);
- merge delegado: si las reglas permiten que el agente mergee, cualquier merge que el diff delegue (p. ej. `gh pr merge --auto` en un workflow, skill o script) exige CI en verde y la Definición de terminado cumplida, y nada hace push directo a `main`;
- dependencias nuevas: `npm audit --omit=dev --audit-level=high` y la regla «Dependencias» de `~/.claude/standards/delivery.md`.

No se reportan, salvo que el diff los empeore de forma concreta: denegación de servicio y límites de uso, endurecimiento sin una vulnerabilidad detrás, lo que solo afecta a tests, y dependencias antiguas sin vulnerabilidad conocida.

### 4. Escribir `review.md`
En `openspec/changes/<change>/review.md` (o, sin OpenSpec, en el cuerpo del PR). Si el archivo existe, agregar una sección numerada; no reescribir las anteriores.

```markdown
# Revisiones de <RQ-xxx>

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## <n>. Revisión de código | Revisión de seguridad

- **Quién:** <agente> (modelo `<modelo>`), <AAAA-MM-DD>, sobre `<base>...<commit>`.
- **Independiente:** sí (otro agente, sesión nueva o subagente con otro modelo) | parcial (subagente con contexto limpio y el mismo modelo) | no (misma sesión que implementó).
- **Implementó:** <agente> (modelo `<modelo>`), según los `Co-Authored-By` de los commits del rango; en modo orquestador, según el modelo que la sesión anotó en la evidencia de cada tarea de `tasks.md` (los commits llevan el de la sesión); «sin dato» si no lo dicen.
- **Alcance:** qué archivos y qué preguntas se revisaron.
- **Resultado:** <n> hallazgos (<altos/medios/bajos/informativos>), o «sin hallazgos» con lo que se comprobó.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · <archivo:línea> <qué falla, en una frase>. Escenario: <entrada o estado → resultado> | Alta, Media, Baja o Info | delegable o espera al dueño | Pendiente |

- **Descartados:** lo que se miró y no es un problema, y por qué.
```

Numerar los hallazgos con una letra por revisión (C de código, S de seguridad) para citarlos después. Severidad: **Crítica**, daño grave o masivo, como pérdida de datos o acceso de terceros a información ajena (se trata como Alta en el flujo); **Alta**, se pierde o expone información, o se salta un permiso; **Media**, resultado incorrecto en un flujo normal; **Baja**, un borde poco probable o sin daño; **Info**, una mejora sin error.

### 5. Mostrar y cerrar
- Mostrar en el chat qué se revisó, cada hallazgo con su escenario y los descartados. Una línea de «sin hallazgos» no basta.
- Los hallazgos **delegables** los corrige quien implementó sin esperar al dueño: anota «Corregido (delegado): …» con el commit o el test, o «Se deja como está: …» (Info), vuelve a pasar `npm run check` y anota esa verificación bajo la tabla. **Tope de intentos:** si la corrección no pasa `check` tras 2 intentos, el hallazgo queda «Pendiente» y se lo dices al dueño, sin un tercer intento. El intento fallido no se commitea en la rama del PR: se guarda en una rama aparte (`wip/RQ-xxx-<hallazgo>`), la rama del PR vuelve a `check` en verde y `review.md` anota el nombre de esa rama. Si discrepa de la clasificación (la corrección exige elegir un comportamiento), lo deja en «Pendiente» y se lo dice al dueño; no lo reclasifica.
- Los hallazgos que **esperan al dueño** los decide el dueño fila por fila; el agente anota su decisión («Corregido: …», «Se deja como está: …», «Fuera de alcance»).
- El resumen del chat y del PR lista también lo corregido de forma delegada, con su corrección.
- **Criterio que se repite.** Quien anota la decisión del dueño (el revisor o la sesión que la recibe) busca si corrige algo que ya corrigió en otro `review.md` (en `openspec/changes/archive/` y en el change en curso); si es así, se lo señala y le propone abrir un issue `estandar` con el borrador de la regla («Proceso en cada funcionalidad» de `~/.claude/standards/README.md`). No crees el issue sin su aprobación; si no hay repetición, no propongas nada.
- Mientras quede una fila en «Pendiente» (o con la decisión vacía), la revisión no está cerrada: la tarea de revisión de `tasks.md` no se marca, el change no se archiva y el requerimiento no pasa a ✅. Se commitea `review.md` tal como está, para que otra sesión u otro agente encuentre lo pendiente en el repositorio y no solo en la conversación.
