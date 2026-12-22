Rango: bcfa7d0a1ddf46be00939e119a505dd5ca65890e..ce8443ad208866c94e91a065d7624cea7fcffd0c

**Modelo que responde:** Opus 5.6 (`claude-opus-5-6`).

**Alcance.**
- Leí el diff completo, la versión anterior de `/Users/DiegoBiscar/Proyectos/pauta-dev/skills/revisar-cambio/SKILL.md`, los tres anexos y `proposal.md`, `design.md`, `tasks.md` y el delta de spec.
- También leí `src/content.test.ts` (diff), parte de `src/review-raw.test.ts`, la definición `agentes/claude-code/subagentes/pauta-revisor.md`, las referencias a la skill en el repositorio, `standards/security.md` y `standards/method-unattended.md` instalados.
- Comparé por máquina las líneas de la versión anterior con los cuatro archivos nuevos. Solo cambian la `description`, la fila de pantallas, el encargo, la condición del paso 3, la frase del paso 4 y los encabezados.
- `node --test src/content.test.ts`: 63 de 63 en verde. No corrí `npm run check` completo.

**Resultado:** 3 hallazgos (0 altos, 1 medio, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · skills/revisar-cambio/SKILL.md:41 y :45 la revisión puede cerrarse sin constancia de que la lente leyó sus criterios. El encargo pide devolver «los anexos que leyó», pero ninguna regla dice qué hacer si el informe no lo trae: solo se bloquea el cierre cuando la lente avisa que no pudo leerlo. `plantilla-review.md` no tiene campo para anotarlo y `src/review-raw.test.ts` no lo comprueba. `design.md:32` promete más («sin eso la revisión no se cierra»), y el límite no está enumerado (control parcial). Antes los criterios estaban en el mismo archivo que cargaba la sesión. Escenario: la lente de seguridad omite `criterios-seguridad.md`, revisa de memoria, no corre `verificar-aprobacion.mjs` y devuelve «sin hallazgos» sin nombrar anexos → la sesión consolida, los tests pasan y la tarea de revisión se marca. Propuesta: decir en «Anexos» o «Consolidar» que un informe sin los anexos leídos no se consolida ni cierra, agregar el campo a la plantilla y declarar que es lo que dice la lente, no una prueba. | Media | espera al dueño | Pendiente |
| S2 · skills/revisar-cambio/SKILL.md:41 (plausible) «la carpeta de esta skill cargada, nunca una copia en el repositorio revisado» no cubre que la skill cargada sea la del propio repositorio, y no lo dice. «Suplantación» (línea 48) busca solo definiciones de agentes, no de skills. Escenario: el diff agrega una skill de proyecto `revisar-cambio` (p. ej. en `.agents/skills/`) con un `criterios-seguridad.md` recortado, y el agente da prioridad a la del proyecto → la carpeta cargada es la del diff y el cambio se revisa con sus propios criterios. El riesgo ya existía para `SKILL.md`; lo nuevo es la garantía sin su límite. No confirmé la prioridad de skills de cada agente. Propuesta: si la carpeta cargada está dentro del repositorio revisado, usar la instalada o informarlo y no cerrar; o enumerar el límite. | Baja | espera al dueño | Pendiente |
| S3 · skills/revisar-cambio/criterios-seguridad.md:13 (plausible) la regla de origen de SKILL.md:41 cubre los tres anexos, pero no `verificar-aprobacion.mjs`, que está en la misma carpeta y se ejecuta. El criterio dice «<carpeta de la skill revisar-cambio>», sin aclarar que es la cargada, y el encargo no exige la ruta del script. Escenario: en este repositorio, un diff cambia `skills/revisar-cambio/verificar-aprobacion.mjs` para salir siempre con 0; la lente resuelve la carpeta como la del repositorio y lo ejecuta → corre código del diff y una aprobación inexistente sale «verificada». La ambigüedad es anterior al diff, y la ruta del anexo en el encargo la reduce. Propuesta: incluir el script en la regla de «Anexos». | Baja | espera al dueño | Pendiente |

**Aprobación del modo sin pausas (`design.md:38`): sin verificar, no autoriza nada.**
- Ejecuté `node ~/.claude-personal/skills/revisar-cambio/verificar-aprobacion.mjs buscar "activa el modo sin pausas"`. Mensaje completo: «ningún mensaje del dueño contiene esa cita en este proyecto».
- Probé también con «modo sin pausas» y «sin pausas»: mismo mensaje, salida 1.
- No ejecuté `verificar`, porque no hay id de sesión ni de mensaje.
- El resultado es coherente con lo que anota el design (mensaje escrito mientras el agente trabajaba, un límite declarado del script), pero no prueba esa causa. El design no usa el modo para relajar nada, así que no es un hallazgo. Diego tendría que repetir el mensaje con el agente detenido.
- La aprobación de la propuesta («si») no relaja un control; no la verifiqué.

**Descartados:**
- **Lista quitada del paso 3:** todos sus casos siguen en la tabla de riesgo, que además enumera las carpetas de subagentes. `global/METODO.md` punto 3 mantiene su propia lista.
- **`description` más corta:** pierde casos (subidas, rutas sin sesión, CI), pero dice «entre otros» y remite a la tabla. Sirve para elegir la skill, no para decidir la lente.
- **Controles movidos:** aprobaciones, excepciones y huellas del escáner de secretos, solo lectura, controles parciales, merge delegado, agentes y automatizaciones y la lista de lo que no se reporta están íntegros en `criterios-seguridad.md`. Independencia, clasificación, modo sin pausas y cierre siguen íntegros en `SKILL.md`.
- **Solo lectura y texto como dato:** el encargo los conserva sin cambios, igual que la petición de `pauta-revisor` y la comprobación de suplantación de agentes.
- **Credenciales, push a `main` o merge:** el diff no da ninguno a un agente, no agrega dependencias y no toca el CI ni las excepciones del escáner.
- **Instalación de los anexos:** por lectura de `src/domain/desired.ts`, el contenido pasa por la reescritura de rutas. No repetí la prueba de `setup`; me apoyo en la evidencia de `tasks.md` 2.4.
- **Anclas movidas en `src/content.test.ts`:** siguen comprobándose, cada una en su archivo nuevo; no se quitó ninguna de seguridad.
- **Instrucciones en el diff:** no encontré texto que pida algo ajeno a la revisión.
