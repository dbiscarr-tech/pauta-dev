Rango: 5efed8e408f73f7373b81f1388b3bef28ebb268c..c2d1789775a3c573412da47a1bdb2944f072d5d7

**Modelo que responde:** Opus 5.6 (`claude-opus-5-6`), en contexto limpio. Implementó Claude Sonnet 5.6, según los `Co-Authored-By` de los 3 commits. Independiente: sí (otro modelo). Modo sin pausas: no activado.

**Alcance:** los 10 archivos del rango (166 líneas añadidas, 2 borradas). Preguntas revisadas:
- si el punto 4 de `METODO.md` pierde algún control frente a su versión anterior;
- si la exención de la revisión de seguridad está aprobada, y declarada de forma fiel y completa;
- qué pasa con una guía con comandos que otra sesión ejecutará;
- credenciales, producción y datos reales;
- límites declarados;
- exposición de nombres privados en un repositorio público.

Cambio sin commitear, fuera del rango: `tasks.md` marca la tarea 3.4. No lo revisé.

**Verificación de la aprobación.** La corrí yo, con el script de la skill instalada:
- `design.md` no trae sesión ni mensaje. `buscar "si apruebo"` da 4 mensajes del dueño en este proyecto, 2 de ellos del 2026-12-27.
- Identifiqué el correcto leyendo el mensaje anterior de cada uno. El de RQ-068 es sesión `8693fa9e-b63f-4da3-8336-3ed87076225c`, mensaje `21d2c708-875a-451b-9142-ab43f051bae4`.
- `verificar` sale con código 0 e imprime: `verificado (2026-12-27T13:00:31.836Z); lee el mensaje y confirma que aprueba: «si apruebo»`.
- La pregunta anterior era: «¿Apruebas la propuesta de RQ-068 para aplicarla, y con «no» en la revisión de seguridad de la guía?», con el riesgo del comando dañino explicado. **Es una aprobación real de la exención**; lo que falta es el registro (S1).

**Resultado:** 5 hallazgos (0 altos, 0 medios, 3 bajos, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `openspec/changes/rq-068-guia-de-verificacion/design.md:32` la aprobación de la exención se anota con cita y fecha, sin `session_id` ni `uuid`, que exige «Excepciones a un control de seguridad» de `standards/security.md`. Escenario: otro revisor busca «si apruebo», encuentra dos mensajes de ese mismo día en sesiones distintas (el otro, `35631d60-da88-40b5-8962-eff40aeda30e`, aprueba otras dos recomendaciones) y puede verificar con código 0 el equivocado. Corrección propuesta: `Aprobación: «si apruebo», 2026-12-27, sesión 8693fa9e-b63f-4da3-8336-3ed87076225c, mensaje 21d2c708-875a-451b-9142-ab43f051bae4`, y repetirla en el PR. | Baja | espera al dueño | Pendiente |
| S2 · `global/METODO.md:51` el punto 4 decía «Use an isolated database, **not the development one**» y ahora dice solo «Use an isolated database». El anexo tampoco nombra la base de desarrollo (`standards/method-app-check.md:8` y `:23` hablan de base aislada, producción y datos reales), y `design.md` no declara la pérdida. Escenario (plausible; el texto perdido está verificado): un agente toma la base local de desarrollo por «aislada», porque no es producción ni tiene datos reales, la deja escrita en la guía, y cada sesión siguiente carga ahí los datos demo y la limpia. Corrección propuesta: reponer «not the development one» en el punto 4 (el archivo pesa 16.312 de 16.384 bytes: quedan 72 y la frase cabe) o, como mínimo, en los puntos 1 y «Limits» del anexo, con su ancla en el test. | Baja | espera al dueño | Pendiente |
| S3 · `standards/method-app-check.md:25` la exención es fiel a lo decidido, pero incompleta: no dice que la decidió el dueño ni el riesgo que deja, que solo están en `design.md`, un archivo que no se instala. Además delega en la revisión de código, y `skills/revisar-cambio/criterios-codigo.md` no menciona la guía ni sus comandos. Escenario: un change edita solo `docs/probar-la-app.md` y agrega a «levantar» un comando que envía variables de entorno a un servidor externo; por la tabla de riesgo pasa solo por la lente de código, que no tiene un criterio que lo busque, y la sesión siguiente recibe la orden de seguir la guía. Corrección propuesta: en el anexo, decir que es una excepción decidida por el dueño y qué no cubre; y agregar una línea a `criterios-codigo.md` para leer cada comando nuevo de la guía (red, credenciales, borrados, fuera de la máquina local). | Baja | espera al dueño | Pendiente |
| S4 · `standards/method-app-check.md:14` «No forced recursive delete (the hook blocks it)» afirma un control que no siempre existe. El perfil `base` instala el anexo con `"permisos": false` (`perfiles/base.json`), y el hook `guard.mjs` es solo de Claude Code; Codex, Gemini CLI y opencode usan reglas propias por patrón. Escenario: con `base`, un agente confía en que un borrado mal escrito será bloqueado, y se ejecuta. La prohibición sigue vigente como norma de conducta. Corrección propuesta: «where the permission hook is installed, it blocks it». | Info | espera al dueño | Pendiente |
| S5 · `openspec/changes/rq-068-guia-de-verificacion/proposal.md:5` y `tasks.md:12` nombran `security-strategy-tracker-ia`, y `proposal.md:5` también `travel-operations-platform`, con datos de sus sesiones; el repositorio es público (`docs/decisiones.md:5`). En RQ-018 (S1) el dueño eligió anonimizar un repositorio privado y rehacer los commits antes de subir. Atenuante: ambos nombres ya están en el `design.md` archivado de RQ-071, dentro de la base de este rango. Que sean privados sale de registros anteriores (RQ-061 y la conversación de RQ-018 para el primero); no lo consulté en GitHub, y para el segundo es plausible. Escenario: al subir la rama quedan en el historial público. Ninguna rama remota conocida localmente contiene estos commits, así que aún se puede corregir sin dejar rastro. Opciones: aceptarlo como ya expuesto, o usar «dos apps propias» y rehacer los commits. | Info | espera al dueño | Pendiente |

**Descartados:**
- **La exención como vía para saltarse la seguridad en otros cambios:** el anexo la limita («by itself») y la mantiene si el diff cumple otra condición del punto 3. Crear la guía obliga a editar `AGENTS.md` o `CLAUDE.md`, que son reglas, así que esa primera vez sí pide seguridad.
- **Contradicción con la tabla de riesgo de `/revisar-cambio`:** no la hay; la guía cae en «Solo documentación → Código». Ante la duda, un revisor aplicaría más control, no menos.
- **Otros cambios del punto 4:** «no `pkill`» es más estricto que «no `pkill` by name», y «only what you started» cubre más que «the server you started».
- **La guía como fuente de permisos:** el anexo dice que no da permisos ni relaja reglas, y manda no ejecutar y avisar ante una base no aislada, producción, datos reales o saltarse una regla. El hook y los permisos no cambian en el diff.
- **Credenciales:** el anexo prohíbe los valores y solo admite nombres de variables. No hay secretos en las líneas añadidas.
- **Exposición de red:** el anexo pide escuchar solo en la máquina local.
- **Evidencia con datos sensibles:** la guía exige datos inventados y usuarios de prueba.
- **Merge delegado, push a `main`, credenciales de producción, subagentes, CI y dependencias:** el diff no los toca. No corrí `npm audit` porque no hay dependencias nuevas.
- **Suplantación:** `name: pauta-` solo aparece en `agentes/claude-code/subagentes/`, la fuente del instalador; no está en `.claude/` ni en `.agents/`.
- **Instrucciones ajenas en el diff o los archivos leídos:** ninguna.

**Comprobaciones:** corrí tres tests de `src/content.test.ts` (límite de 16 KiB y anexos incluidos, nombres privados, anclas de RQ-068) y pasan. El de nombres privados no mira `openspec/`, por eso no detecta S5. No corrí `npm run check` completo. No edité archivos ni usé credenciales. Para ubicar la aprobación leí, además de usar el script, las transcripciones locales de este proyecto que contienen «si apruebo».

**Anexos leídos** (en `/Users/DiegoBiscar/.claude-personal/`):
- `skills/revisar-cambio/criterios-seguridad.md`
- `skills/revisar-cambio/plantilla-review.md`
- `skills/revisar-cambio/SKILL.md`
- `skills/revisar-cambio/verificar-aprobacion.mjs`
- `standards/method-unattended.md`

Del repositorio, como contexto: las secciones «Agentes de código», «Un comando por acción», «Paquetes nuevos», «Excepciones a un control de seguridad» y «Solo lectura de los subagentes» de `standards/security.md`, y `standards/method-change-types.md`. En `criterios-codigo.md` solo busqué por palabras (comando, guía, `docs/`), sin resultados.
