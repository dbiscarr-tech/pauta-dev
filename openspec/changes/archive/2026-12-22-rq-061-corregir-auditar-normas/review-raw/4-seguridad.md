Rango: 905df04fd1978c5f0b6528710bf18c6781ec732d..f6a0dc9fc92901733a32bf3740434282027177fd

## Revisión de seguridad (rango completo): RQ-061

- **Modelo que responde:** Claude Opus 5.6 (`claude-opus-5-6`), 2026-12-22.
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los commits del rango. Otro modelo: independiente «sí». Es el mismo revisor de la pasada parcial, sin la conversación de quien implementó.
- **Modo sin pausas:** no activo.
- **Alcance:** cubrí todo el rango, que parte del merge-base con `origin/main` (lo comprobé).
  - **Contenido y script:** `skills/auditar-normas/SKILL.md` y `sesiones.py`, contra su versión en 905df04.
  - **Reglas y documentación:** `global/METODO.md`, `standards/delivery.md`, `docs/REQUIREMENTS.md`, `docs/modulos.md` y `docs/uso.md`.
  - **Tests y change:** los dos archivos de `src/`, proposal, design, specs, tasks y `review.md`. De `review-raw/`, leí los informes 1 y 2; no releí el 3 ni el 4 (este es mi informe anterior).
  - **Correcciones nuevas:** 82e5fd2 (C8 y C9) y las de S4, S5, S6 y C10. Estas están en d57f91c; f6a0dc9 solo anota las decisiones.
  - **Pruebas:** `src/sessions-script.test.ts` y `src/content.test.ts`, 68 de 68 en verde, solo con datos de prueba. No corrí `npm run check` completo.
- **Resultado:** 6 filas (0 altas, 0 medias, 5 bajas, 1 informativa). S4, S5 y S6 son de la pasada anterior; S7, S8 y S9 son nuevas.

**Correcciones**
- **S4, S6 y C10:** resueltas.
- **S5:** resuelta para la cita y los identificadores; queda la rama (S8).
- **C8:** resuelta para squash y rebase, pero abre S7.
- **C9:** resuelta.
- **S1, S2, S3 y C3:** siguen resueltas en la cabeza nueva.

S4, S5 y S6 van con el texto original y «Pendiente», como pediste. En `review.md` ya figuran como «Corregido: d57f91c», con aprobación de Diego verificada abajo.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S4 · `skills/auditar-normas/SKILL.md:39` La auditoría busca las decisiones del dueño solo con `verificar-aprobacion.mjs buscar "<cita>"`, que no distingue a cuál mensaje se refiere una cita corta. Escenario: un `review.md` anota «Corregido (Diego aprobó, «si»)» sin que Diego lo aprobara; `buscar "si"` en este proyecto devuelve hoy 97 mensajes suyos, y el auditor puede dar la decisión por respaldada. La skill no pide usar `verificar` con el `session_id` y el `uuid` anotados, que es lo que exige «Excepciones a un control de seguridad» de `standards/security.md`. Atenuante: la salida trae sesión y fecha, y la auditoría no autoriza nada. Propuesta: usar `verificar` cuando la nota trae ids; si no los trae, usar `buscar` y dejar ❔ una cita corta que no se pueda atar a un solo mensaje por su fecha y a qué respondía. | Baja | espera al dueño | Pendiente |
| S5 · `skills/auditar-normas/SKILL.md:39` El comando nuevo pone entre comillas dobles de shell una cita que sale de un PR o de `review.md`, texto que la propia skill trata como dato de terceros. Escenario (plausible; no lo ejecuté): el cuerpo de un PR de un colaborador, editable después del merge, trae como cita del dueño un texto con `$(comando)` o comillas invertidas; si el agente lo copia tal cual en la plantilla, la shell ejecuta ese comando con los permisos del usuario. Atenuante: el agente puede escapar la cita o notar el intento, y los permisos del agente pueden frenar el comando. El mismo patrón ya existía en `/revisar-cambio`; lo nuevo es aplicarlo a todos los PR de un rango. Propuesta: decir que la cita va entre comillas simples y escapada, y que una cita con `$(`, comillas invertidas o `;` no se pasa a la shell: se informa. | Baja | espera al dueño | Pendiente |
| S6 · `skills/auditar-normas/SKILL.md:51` La regla de no nombrar otros proyectos depende de que sea público el repositorio auditado, no el repositorio donde se crea el issue. Escenario (plausible): se audita un proyecto privado, el paso 4 encuentra la causa en las reglas globales y el issue ofrecido se crea en `pauta-dev`, que es público, con el nombre o las ramas del proyecto privado. Atenuante: los issues se ofrecen, no se crean solos. Propuesta: aplicar la regla también cuando el destino del issue es público. | Info | espera al dueño | Pendiente |
| S7 · `skills/auditar-normas/SKILL.md`, paso 2, «Además, buscar commits hechos directo en `main`» (corrección de C8, 82e5fd2). Descarta un commit si `gh api …/commits/<sha>/pulls` devuelve un PR, pero un push directo también puede quedar asociado a uno. Escenario (plausible; se apoya en el comportamiento documentado de GitHub, no lo ejecuté): con un PR abierto, un agente corre `git push origin feat/x:main`; GitHub marca ese PR como mergeado, la API lo devuelve y la auditoría no lo informa. `mergedBy` tampoco lo delata si el agente usa la cuenta de Diego. En 905df04 ese commit salía ❌. Atenuante: el PR se audita igual por sus demás pasos. Propuesta: descartar el commit solo si el PR tiene `main` como base y el commit no es uno de los de su rama: un squash o rebase hecho en GitHub crea un SHA nuevo. | Baja | espera al dueño | Pendiente |
| S8 · `skills/auditar-normas/SKILL.md`, «Las sesiones» (`sesiones.py <proyecto> <rama>`) y paso 2, «La cita sale de un PR o de un archivo…». La protección de S5 cubre la cita, la sesión y el mensaje, pero no la rama, que sale de `headRefName` y la elige quien abre el PR. Escenario (plausible; no ejecuté la inyección): en un repositorio público se mergea un PR de un colaborador cuya rama contiene `$(…)`, comillas invertidas o `;`; `git check-ref-format --branch` acepta un nombre así (lo comprobé). Si el agente lo copia sin comillas en el comando, la shell ejecuta lo que trae. Atenuante: exige un PR externo mergeado, y el comando con la rama ya existía en 905df04; lo que queda incompleto es el control nuevo. Propuesta: aplicar a la rama la misma regla que a la cita. | Baja | espera al dueño | Pendiente |
| S9 · `skills/auditar-normas/SKILL.md`, paso 2, y `openspec/changes/rq-061-corregir-auditar-normas/design.md`, «Sin reemplazo para lo quitado». Se pierde comprobar que el CI de cada proyecto tenga el paso `npm audit --omit=dev --audit-level=high`, que la skill anterior pedía en «Gate de calidad». El design y el mensaje que Diego aprobó solo nombran la pérdida del paso de deprecación. Escenario: el `ci.yml` de una app más antigua no tiene `npm audit`, o alguien lo quitó; una dependencia de producción que ya estaba recibe una vulnerabilidad alta, el CI sigue verde y la auditoría da ✅ a «CI en verde». Antes salía ❌. `/revisar-cambio` no lo cubre: corre `npm audit` solo con dependencias nuevas. Atenuante: la plantilla de `nuevo-proyecto` trae el paso, y quitarlo en un PR activa la revisión de seguridad. Propuesta: que «CI en verde» compruebe también que corrieron los pasos que «Tracking and CI» exige, o anotar en el design que se acepta la pérdida. | Baja | espera al dueño | Pendiente |

**Aprobaciones contrastadas** con el `verificar-aprobacion.mjs` instalado, sesión `9b1078fe-287a-422b-aebd-33e6e9816901`. Las cuatro salieron con 0:

| Mensaje | Salida completa | A qué respondía |
|---|---|---|
| `ce949928-c777-40fa-a7f2-ce0ef9fe17f6` | «verificado (2026-12-22T18:22:20.651Z); lee el mensaje y confirma que aprueba: «reducela a las 3 comprobaciones»» | El texto dice por sí solo qué pide |
| `df2ac02a-c4e4-4511-bcf0-2769531ff5b7` | «verificado (2026-12-22T18:23:22.239Z); lee el mensaje y confirma que aprueba: «si»» | «¿Apruebas esta propuesta para aplicarla?». No nombraba S1 ni S9 |
| `c8f5b006-e72a-41e5-a033-342cd33cd723` | «verificado (2026-12-22T20:17:54.463Z); lee el mensaje y confirma que aprueba: «si»» | Las recomendaciones para C3, S1, S2 y S3 |
| `bef2a07a-8f7e-485f-b71f-da83fa456981` | «verificado (2026-12-22T20:21:27.791Z); lee el mensaje y confirma que aprueba: «si»» | Las recomendaciones para S4, S5, S6 y C10; lo aplicado coincide |

**Descartados**
- **`sesiones.py`, rutas:** el nombre del proyecto queda en `[A-Za-z0-9-]` y `glob.escape` cubre la carpeta. Las carpetas salen de `HOME`, el entorno y el manifiesto del mismo usuario. No usa red, shell ni `eval`, y no escribe.
- **`sesiones.py`, más carpetas leídas:** son las mismas tres fuentes que usa `verificar-aprobacion.mjs`. Lo que podía publicarse lo cubren S2, S6 y C10.
- **`sesiones.py`, omitir por `uuid`:** ocultar una entrada exige escribir en las transcripciones del propio usuario, límite ya declarado en `standards/security.md`.
- **`METODO.md`:** quitar el worktree temporal reduce lo que puede escribir un subagente de análisis. La skill ya no lo usa, y el delta de `change-review` coincide.
- **`delivery.md`:** «sin verificación automática» describe lo que queda. No quita ningún paso del CI.
- **Búsqueda de permisos, `.env` y secretos en el código:** la propuesta declara que se quita, y el mensaje aprobado nombraba «seguridad en el código». `/revisar-cambio` mira cada diff y el CI busca secretos en el historial. Se pierde el repaso del código ya existente.
- **Texto de terceros como instrucción:** mejora; la skill lo prohíbe y un test lo ancla.
- **Cita entre comillas simples:** `$(` y las comillas invertidas no se expanden ahí, y una cita con `'` no se ejecuta.
- **`src/`:** los tests usan datos inventados, `HOME` temporal y entorno propio. La excepción de ruta que se quitó ya no hace falta.
- **Rutas personales en `review-raw/`:** no hay secretos, y `origin/main` ya publica rutas iguales.
- **Credenciales, merge delegado, dependencias y excepciones del escáner:** el rango no los toca.

**Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md`, completos, de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`. También leí `verificar-aprobacion.mjs` de esa carpeta.

**Avisos**
- No encontré en lo leído instrucciones ajenas a la revisión.
- No edité archivos del repositorio, y `git status` seguía limpio al comprobarlo.
