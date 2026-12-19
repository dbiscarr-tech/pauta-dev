# Revisiones de RQ-038

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `main...8f3ff89`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** reglas, catálogo, skills y plantillas cambiadas, la tabla del README contra los siete `agente.json`, `src/content.test.ts`, `rewrite.ts` y la evidencia de `tasks.md`.
- **Resultado:** 6 hallazgos (0 altos, 2 medios, 2 bajos, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `global/METODO.md` (punto 4 de la Definición de terminado): la prueba en la app necesita un navegador y no dice qué hacer sin él, contra la spec. Escenario: un change de app web en un agente sin navegador puede darse por cumplido con tests o `curl`. | Media | espera al dueño | Corregido: sin navegador, la prueba la hace el dueño y el requerimiento queda ⏸ |
| C2 · `README.md` y `/nuevo-proyecto`: Gemini CLI lee `GEMINI.md`, y `AGENTS.md` solo si `context.fileName` lo declara. Escenario: un proyecto nuevo abierto con Gemini CLI no carga sus reglas, y la tabla dice «yes». No lo introduce el diff. | Media | espera al dueño | Corregido: `/nuevo-proyecto` crea `.gemini/settings.json` y el README declara el límite |
| C3 · `skills/nuevo-proyecto/SKILL.md`: al completar un proyecto con `openspec/`, solo se reparan las skills de Codex. Escenario: un proyecto usado con opencode queda sin las skills `openspec-*`. | Baja | delegable | Corregido (delegado): se reparan las de los agentes que se usen |
| C4 · `src/content.test.ts`: la excepción valía para cualquier línea del archivo y no veía `$HOME/.claude/`. Escenario: se reintroduce la ruta en otra línea de `METODO.md` y el test pasa. | Baja | delegable | Corregido (delegado): cada excepción vale una aparición y se busca también `$HOME/.claude/`. Siguen fuera los comandos y `~/.claude` sin barra: el diseño pide rutas `~/.claude/` |
| C5 · `skills/auditar-normas/SKILL.md`: quedaban frases que hablan solo de Claude. | Info | delegable | Corregido (delegado) |
| C6 · `README.md`, fila «Subagents with their own model»: «the agent's own» oculta que sí admiten modelo propio y que falta instalar `pauta-*`. | Info | delegable | Corregido (delegado) |

Tras los cambios delegados: `npm run check` 277/277.

- **Descartados:** Codex sin solo lectura por agente (confirmado en su documentación); filas de permisos, auditoría y reglas frente a los `agente.json` (coinciden, salvo C2); `document-feature` usa herramientas de Claude, pero los comandos solo se instalan en Claude Code; `sesiones.py` es un límite declarado; los comandos `/model`, `/clear` y `/compact` marcados como de Claude Code no dan un resultado incorrecto; sin referencias rotas ni anclas perdidas; `rewrite.ts` sigue reescribiendo `standards/` y `products/`.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `main...8f3ff89`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** los 28 archivos del diff; cada control reescrito comparado con su texto anterior; datos privados en el repositorio público.
- **Resultado:** 4 hallazgos (0 críticos, 0 altos, 1 medio, 3 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `skills/revisar-cambio/SKILL.md` y `global/METODO.md`: la comprobación contra la suplantación de subagentes y la fila de riesgo solo miran `.claude/agents/`, y no lo dicen. Escenario: un repositorio trae `.opencode/agents/` o `.gemini/agents/` con un «revisor» con permisos de escritura y nada manda buscarlo. Plausible, según la documentación. | Media | espera al dueño | Corregido: se buscan las carpetas de definiciones de los demás agentes, con la lista declarada como incompleta |
| S2 · `README.md`, fila «Read-only reviewer»: no dice que en los otros agentes no se instala ningún revisor. Escenario: se da por hecho que el revisor de Cursor no puede escribir. | Baja | espera al dueño | Corregido: el README dice que solo Claude Code recibe un revisor |
| S3 · `skills/disenar-interfaz/SKILL.md`: una sesión nueva sí puede leer el código y la base; el texto no dice que la restricción es norma de conducta ni quién abre la sesión. Escenario: el recorrido lee `.env*` y el informe no lo advierte. | Baja | espera al dueño | Corregido: la sesión la abre el dueño fuera del repositorio y se declara norma de conducta |
| S4 · `README.md`: «Without a browser… is not done» puede leerse como permiso para omitir el punto 4 de la Definición de terminado. Escenario: un change con pantallas llega a ✅ sin prueba en la app. Plausible. | Baja | espera al dueño | Corregido: el README limita la frase a `/disenar-interfaz` |

- **Descartados:** «modelo de nivel equivalente» no relaja la independencia; sin subagentes no hay modo orquestador (endurece); autocompact no es un control de seguridad; el límite de transcripciones está declarado; `/security-review (Claude Code)` solo dice de quién es; `openspec init --tools` no ejecuta texto de terceros; las plantillas no pierden controles; sin datos privados; sin cambios en push, credenciales ni merge; en este repositorio no hay `.claude/agents/`.

## 3. Revisión de código (segunda vuelta, solo las correcciones)

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió: `claude-sonnet-5-5`), 2026-12-19, sobre `8f3ff89...5aeedba`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** las correcciones de C1 a C6 y S1 a S4.
- **Resultado:** 2 hallazgos (1 bajo, 1 informativo). El bajo (C7, la búsqueda no mira nombres de archivo) es el mismo defecto que S5 y queda en esa fila.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C8 · `README.md`, nota ³: decía que en un proyecto existente la línea se agrega a mano, pero `/nuevo-proyecto` también completa proyectos. | Info | delegable | Corregido (delegado): depende de si el archivo existe |

- **Descartados:** formato de `.gemini/settings.json` (sin contrastar en línea); la marca `owner in DEV` coincide con el anexo de tipos; tabla del README bien formada; sin contradicciones sobre «sin navegador».

## 4. Revisión de seguridad (segunda vuelta, solo las correcciones)

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió: `claude-opus-5-5`), 2026-12-19, sobre `8f3ff89...5aeedba`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** las correcciones de C1, C2 y S1 a S4, y que no debiliten otro control.
- **Resultado:** 2 hallazgos (1 bajo, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S5 (con C7) · `skills/revisar-cambio/SKILL.md` y `global/METODO.md`: la búsqueda contra suplantación mira el contenido, pero en algunos agentes el nombre sale del archivo. Escenario: `.opencode/agents/pauta-revisor.md` sin `name:` y con permiso de escritura no se encuentra. Plausible, según la documentación. | Baja | espera al dueño | Corregido: se busca dentro de los archivos y por nombre de archivo |
| S6 · `global/METODO.md`: «your agent's own folder» no dice cuál, y «las carpetas del repositorio» puede leerse como solo las de la raíz. Escenario: en un monorepo, `packages/x/.claude/agents/` queda fuera. | Info | espera al dueño | Corregido: en cualquier nivel del repositorio |

- **Descartados:** la prueba en manos del dueño no relaja el punto 4; la sesión de recorrido queda declarada como norma de conducta; `.gemini/settings.json` no carga texto de terceros nuevo; sin datos privados ni cambios en push, credenciales o merge.

Tras corregir S5 y S6: `npm run check` en verde. Sin tercera vuelta: tope de dos.
