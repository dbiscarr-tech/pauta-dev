# Revisiones de RQ-060

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-22, sobre `bcfa7d0...ce8443a`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** la skill dividida contra la versión anterior, referencias, delta spec, tests y reescritura de rutas.
- **Resultado:** 2 hallazgos (1 medio, 1 bajo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · skills/revisar-cambio/SKILL.md:45 el «Encargo» perdió «los pasos»: antes mandaba «los archivos de contexto del paso 1, los pasos y las «Reglas» de esta skill que le tocan» y ahora solo las rutas de los anexos y las «Reglas»; las instrucciones del paso 1 (líneas 62-63) no están en ningún anexo. Escenario: un change declarado «análisis» trae código de app y la sesión arma el encargo como dice la línea 45 → la lente de código no recibe «si el diff no cuadra con el tipo declarado, es un hallazgo», ni el gate y el «probado en…» del tipo, ni «quién llama al código cambiado y sus tests»; el defecto puede pasar sin fila. Es un cambio de sentido que `proposal.md` no declara | Media | delegable | Corregido (delegado): el encargo vuelve a llevar el paso 1; ancla en `src/content.test.ts`. |
| C2 · duplica S1 · skills/revisar-cambio/SKILL.md:41 solo impide cerrar cuando la lente dice que no pudo leer un anexo; ninguna línea le pide a la sesión comprobar los «anexos que leyó» (pedidos en la línea 45), aunque `design.md` («Risks») fija «el informe dice que la leyó; sin eso la revisión no se cierra». Escenario: la lente de seguridad no abre `criterios-seguridad.md` y devuelve «sin hallazgos» sin nombrar anexos → la sesión consolida y cierra la revisión sin incumplir ninguna línea de la skill | Baja | delegable | Pendiente |

Verificación de C1: `npm run check` en verde (350 tests).

C2 es el mismo defecto que S1 (se conserva la fila de seguridad), así que espera la decisión sobre S1.

- **Descartados:** reglas movidas completas; la lista quitada del paso 3 está en la tabla de riesgo; referencias internas, severidades para las lentes, instalador y `review-raw.test.ts`. Detalle en `review-raw/1-codigo.md`.

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22, sobre `bcfa7d0...ce8443a`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** controles movidos, lista de activación, origen de anexos y script, cierre sin criterios.
- **Resultado:** 3 hallazgos (1 medio, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · duplica C2 · skills/revisar-cambio/SKILL.md:41 y :45 la revisión puede cerrarse sin constancia de que la lente leyó sus criterios. El encargo pide devolver «los anexos que leyó», pero ninguna regla dice qué hacer si el informe no lo trae: solo se bloquea el cierre cuando la lente avisa que no pudo leerlo. `plantilla-review.md` no tiene campo para anotarlo y `src/review-raw.test.ts` no lo comprueba. `design.md:32` promete más («sin eso la revisión no se cierra»), y el límite no está enumerado (control parcial). Antes los criterios estaban en el mismo archivo que cargaba la sesión. Escenario: la lente de seguridad omite `criterios-seguridad.md`, revisa de memoria, no corre `verificar-aprobacion.mjs` y devuelve «sin hallazgos» sin nombrar anexos → la sesión consolida, los tests pasan y la tarea de revisión se marca. Propuesta: decir en «Anexos» o «Consolidar» que un informe sin los anexos leídos no se consolida ni cierra, agregar el campo a la plantilla y declarar que es lo que dice la lente, no una prueba. | Media | espera al dueño | Pendiente |
| S2 · skills/revisar-cambio/SKILL.md:41 (plausible) «la carpeta de esta skill cargada, nunca una copia en el repositorio revisado» no cubre que la skill cargada sea la del propio repositorio, y no lo dice. «Suplantación» (línea 48) busca solo definiciones de agentes, no de skills. Escenario: el diff agrega una skill de proyecto `revisar-cambio` (p. ej. en `.agents/skills/`) con un `criterios-seguridad.md` recortado, y el agente da prioridad a la del proyecto → la carpeta cargada es la del diff y el cambio se revisa con sus propios criterios. El riesgo ya existía para `SKILL.md`; lo nuevo es la garantía sin su límite. No confirmé la prioridad de skills de cada agente. Propuesta: si la carpeta cargada está dentro del repositorio revisado, usar la instalada o informarlo y no cerrar; o enumerar el límite. | Baja | espera al dueño | Pendiente |
| S3 · skills/revisar-cambio/criterios-seguridad.md:13 (plausible) la regla de origen de SKILL.md:41 cubre los tres anexos, pero no `verificar-aprobacion.mjs`, que está en la misma carpeta y se ejecuta. El criterio dice «<carpeta de la skill revisar-cambio>», sin aclarar que es la cargada, y el encargo no exige la ruta del script. Escenario: en este repositorio, un diff cambia `skills/revisar-cambio/verificar-aprobacion.mjs` para salir siempre con 0; la lente resuelve la carpeta como la del repositorio y lo ejecuta → corre código del diff y una aprobación inexistente sale «verificada». La ambigüedad es anterior al diff, y la ruta del anexo en el encargo la reduce. Propuesta: incluir el script en la regla de «Anexos». | Baja | espera al dueño | Pendiente |

- **Aprobación del modo sin pausas:** sin verificar, no autoriza nada. `buscar "activa el modo sin pausas"` imprime «ningún mensaje del dueño contiene esa cita en este proyecto» (salida 1).
- **Descartados:** controles movidos íntegros, solo lectura y texto como dato, sin credenciales, push ni merge. Detalle en `review-raw/2-seguridad.md`.
