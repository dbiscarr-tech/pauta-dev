# Revisiones de RQ-013

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** subagente de Claude Code (modelo `claude-opus-5-5`), 2026-11-17, sobre `main...519b0a3`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** sesión de Claude Code (modelo Sonnet 5.5), según los `Co-Authored-By` de `8c4185b`, `fa035ef`, `f0de2b9` y `519b0a3` y la evidencia de `tasks.md` (sin subagentes); `54d66d2` (fila del backlog) lleva Opus 5.5.
- **Alcance:** los 15 archivos del rango (`global/METODO.md`, `CLAUDE.md`, `README.md`, `docs/REQUIREMENTS.md`, plantillas y `SKILL.md` de `/nuevo-proyecto`, `skills/revisar-cambio/SKILL.md`, `src/content.test.ts` y los artefactos del change), contrastados con el proposal, el `design.md` y el delta `change-types`. Preguntas: si la sección «Change types» es coherente con los siete puntos de la «Definición de terminado»; si un proyecto sin tipo queda igual que antes; si los consumidores del método (`auditar-normas`, `config.yaml` de las plantillas, el `CLAUDE.md` de este repositorio) quedan coherentes; si los tests nuevos fallarían sin el contenido. Tipo del change: «metodología o contenido» según `tasks.md` 3.3 (pero ver C3). `npm run check` corrido en la cabeza: verde.
- **Resultado:** 5 hallazgos (0 altos, 2 medios, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `global/METODO.md:59` y `:67-68` dicen que un tipo cambia solo los puntos 2, 4 y 5 y que «el resto aplica tal cual», pero para «Analysis or decision» y «Procedure» el resto no puede aplicarse: el punto 1 exige tests automáticos y el 7 un PR con `Closes #N` y CI en verde, y un trámite sin código ni OpenSpec no tiene ni tests ni, necesariamente, PR. Escenario: un change de tipo trámite (p. ej. pedir un permiso a un tercero) → por la regla escrita no puede quedar terminado nunca, o el agente se salta los puntos 1 y 7 sin que la regla lo diga. Exige elegir qué puntos aplican a cada tipo (el `design.md` dice «sin código» pero no qué pasa con 1, 6 y 7). | Media | espera al dueño | Aprobada la propuesta del revisor (2026-11-17): corregido en `METODO.md` |
| C2 · `skills/auditar-normas/SKILL.md:55` y `:72-79` no se actualizaron: la auditoría de la «Definición de terminado» por PR sigue exigiendo «la app levantada o probada» y filas 📋/🔨 con issue abierto, sin mirar el tipo del proyecto. Escenario: se audita proyecto-infra declarado «infraestructura y configuración» → cada PR probado en DEV por el dueño aparece como incumplimiento por no levantar la app; un proyecto de análisis aparece sin tests ni prueba en la app. La corrección es leer el tipo como ya lo hace `/revisar-cambio` paso 1 y auditar contra su fila de «Change types». | Media | delegable | Corregido (delegado): `auditar-normas` lee el tipo y audita contra su fila |
| C3 · `CLAUDE.md` de este repositorio no declara `Tipo de proyecto` ni el `proposal.md` del change tiene `Tipo:` en su primera línea, así que, por la regla nueva (`global/METODO.md:59`), RQ-013 y todo change de ia_dev son «web app». Escenario: la tarea 3.4 de `tasks.md` prueba con `ia_dev setup` y `doctor` en un HOME de prueba (la fila «Method or content»), pero según su propia regla el change debería probarse «en la app corriendo, vista móvil y base aislada», que no existe; `tasks.md` 3.3 ya asume el tipo «metodología o contenido», así que no hay comportamiento que elegir: falta escribir la línea. | Baja | delegable | Corregido (delegado): `Tipo de proyecto: metodología o contenido` en `CLAUDE.md` |
| C4 · `skills/nuevo-proyecto/plantillas/config.yaml` no cambió, aunque el proposal (What Changes, línea 13) promete que la plantilla `config.yaml` «reconoce» el tipo. Escenario: en un proyecto nuevo de infraestructura, la regla `tasks` del `config.yaml` sigue pidiendo «una tarea por cada punto de la Definición de terminado» y la regla `proposal` exige mantener los encabezados tal cual, sin mencionar la línea `Tipo:` → el agente que propone un change de otro tipo no recibe la indicación y genera las tareas de app web. Corrección: agregar a `rules.proposal` y `rules.tasks` la mención del tipo, o quitar `config.yaml` del proposal. | Baja | delegable | Corregido (delegado): reglas `proposal` y `tasks` de `config.yaml` mencionan el tipo |
| C5 · `global/METODO.md:59-68` y `skills/nuevo-proyecto/plantillas/CLAUDE.md:11`: el valor de la declaración está en español (`Tipo de proyecto: infraestructura y configuración`) y los tipos de la tabla en inglés («Infrastructure and configuration»), sin la equivalencia escrita. Escenario: un agente que lee `Tipo de proyecto: trámite` tiene que inferir que es «Procedure (paperwork)»; hoy es inferible, pero un usuario del perfil `base` (en inglés) no sabe qué valor escribir. Mejora: poner el nombre en español entre paréntesis en cada fila o aceptar ambos. | Info | delegable | Corregido (delegado): `METODO.md` acepta el nombre en inglés o en español |

- **Descartados:**
  - Proyecto sin tipo declarado: los puntos 2, 4 y 5 reescritos conservan el texto anterior para la app web (base aislada, `pkill`, móvil, `openspec validate --strict`); no se pierde ningún control para el tipo por defecto.
  - Tests: los dos tests nuevos de `src/content.test.ts` fallan si se quita la sección o las anclas (comprobado leyendo el test: cada ancla es literal de `METODO.md` o de las skills); `npm run check` en verde en `519b0a3`.
  - `/revisar-cambio` paso 1: lee el tipo y trata la discordancia entre tipo y diff como hallazgo; coherente con el `design.md` (riesgo «tipo mal declarado»).
  - Plantilla del PR: la nota remite a «Change types» sin cambiar la lista; suficiente para el tipo por defecto.
  - `/nuevo-proyecto` crea issues solo para filas 📋: en un proyecto nuevo no hay filas ⏸, así que no cambia.
  - El instalador no cambia: `perfiles/base.json` y `personal.json` ya instalan `global/METODO.md`, así que la sección llega a ambos perfiles.

## 2. Revisión de seguridad

- **Quién:** subagente de Claude Code (modelo `claude-opus-5-5`), 2026-11-17, sobre `main...519b0a3`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** sesión de Claude Code (modelo Sonnet 5.5), como en la revisión 1.
- **Alcance:** el diff toca reglas y skills de agentes (`global/METODO.md`, `/revisar-cambio`, `/nuevo-proyecto`). Preguntas: si algún control de la «Definición de terminado» se debilita según el tipo; si el diff da a un agente credenciales o acciones en DEV o PROD sin el dueño; si algo hace ejecutar texto externo; si el tipo declarado puede usarse para saltar controles. Sin dependencias nuevas (`package.json` no cambia).
- **Resultado:** 1 hallazgo (0 altos, 1 medio).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `global/METODO.md:67`: la fila «Analysis or decision» dice «review optional», que contradice el punto 3 (`:52`, revisión de código siempre y de seguridad si toca reglas o skills) y la propia regla de `:59` de que un tipo solo cambia los puntos 2, 4 y 5. Escenario: un change declarado `Tipo: análisis o decisión` cuyo entregable es un documento que se vuelve regla o skill para agentes (p. ej. un análisis que deja una nueva entrada en `standards/` o en `METODO.md`) → siguiendo la tabla, el agente puede omitir `/revisar-cambio` y con ella la revisión de seguridad del texto que leerán otros agentes; el tipo lo escribe el mismo agente en el `proposal.md`, y el control de `/revisar-cambio` sobre «el diff no cuadra con el tipo» no corre si la revisión se omite. Corrección propuesta: «review optional» solo cuando el entregable no toca reglas, skills, estándares ni permisos de agentes, o quitar la palabra y dejar el punto 3 como está. | Media | espera al dueño | Aprobada la propuesta del revisor (2026-11-17): corregido en `METODO.md` |

- **Descartados:**
  - «Who and where» con `agent in DEV`: el diff no da credenciales ni acceso a DEV; para infraestructura y configuración la «Verification round» prohíbe al agente ejecutar en DEV lo que requiere privilegios del dueño, y `pending PROD` no autoriza ninguna acción en producción. Qué credenciales tiene el agente en su entorno no se verifica desde un diff.
  - Tipo declarado por el agente para relajar el gate (fuera del caso de S1): el `proposal.md` pasa por la aprobación del dueño, y `/revisar-cambio` compara el tipo con el diff; el CI sigue corriendo `check`, `openspec validate` y `npm audit` en todo PR, cualquiera sea el tipo.
  - `docs/verificacion.md`: es contenido del repositorio escrito por el agente, no texto de terceros; nada lo ejecuta.
  - No hay push a `main`, merge automático ni lectura de issues o correos como instrucción en el diff.
