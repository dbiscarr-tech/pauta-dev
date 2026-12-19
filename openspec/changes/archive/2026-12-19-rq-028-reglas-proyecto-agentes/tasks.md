# Tasks

## 1. Proyectos nuevos

- [x] 1.1 Plantilla `AGENTS.md` neutral (con el contenido de la actual) y `CLAUDE.md` que la importa; `config.yaml` y las demás plantillas nombran las reglas del proyecto. Se comprueba con tests en `src/content.test.ts`: import, sin `~/.claude/`, tipo de proyecto y suma bajo 32 KiB — tests «a new project keeps its rules in AGENTS.md», «fit in the 32 KiB» y «every item of the OpenSpec configurations stays a string» (arregla una regla de `tasks` sin comillas que OpenSpec descartaba); suma actual 26,5 KB
- [x] 1.2 `skills/nuevo-proyecto/SKILL.md`: `--tools claude,codex`, los dos archivos y los casos de carpeta existente. Se comprueba siguiendo los pasos en una carpeta desechable, nueva y con un `AGENTS.md` previo — ensayado en carpetas desechables: nueva (`.claude/` y `.agents/` creados) y con `AGENTS.md` previo (bloque anterior intacto byte a byte)

## 2. Método y skills

- [x] 2.1 `global/METODO.md` y `global/CLAUDE.md` nombran la convención, con ancla en `src/content.test.ts` — ancla «a project with only `CLAUDE.md` keeps them there»; `npm run check` 261 en verde
- [x] 2.2 Las skills y el comando que leen las reglas del proyecto (`revisar-cambio`, `auditar-normas`, `recorrido-arquitectura`, `documentar-entrega`, `document-feature`) leen `AGENTS.md` y `CLAUDE.md`. Se comprueba con `grep` de `CLAUDE.md` en `skills/` y `commands/` — `grep CLAUDE.md skills commands`: solo quedan las reglas globales y los pares con `AGENTS.md`

## 3. Este repositorio y documentación

- [x] 3.1 Reglas de este repositorio a `AGENTS.md`, `CLAUDE.md` con el import y `openspec init --tools codex`, comprobando antes en una copia que no cambia `openspec/config.yaml` — ensayado en un clon: `openspec init --tools codex --no-animation` solo crea `.agents/`; `AGENTS.md` pesa 3,8 KB
- [x] 3.2 `GUIA.md` (incluye cómo migrar un proyecto y el límite de Codex) y `docs/metodologia.md` (`README.md` se revisó y no necesitó cambios) — guía «Pasar un proyecto a `AGENTS.md`»; `openspec init --tools codex` sin `--language` probado sobre un `config.yaml` existente (no lo cambia; con `--language` falla)
- [x] 3.3 «Reglas y skills para agentes de código» (`standards/integrations.md`): comprobar que las reglas y skills no suman sintaxis propia de un agente fuera del `@AGENTS.md` — el diff de `global/`, `skills/` y `commands/` no suma sintaxis propia de un agente; el único `@AGENTS.md` está en la plantilla y el `CLAUDE.md` del proyecto

## 4. Cierre

- [x] 4.1 Tests de la lógica central (Definición de terminado, punto 1) — 3 tests nuevos en `src/content.test.ts`
- [x] 4.2 `npm run check` en verde — `npm run check`: 261 en verde
- [x] 4.3 `/revisar-cambio` (código y seguridad) y decisiones en `review.md` — código (Sonnet) y seguridad (Opus), sin filas pendientes
- [x] 4.4 `ia_dev setup` y `doctor` en un HOME desechable; en una sesión de prueba de Claude Code, un proyecto nuevo carga las reglas de `AGENTS.md`. La carga en Codex se anota como `pending pilot` en `docs/verificacion.md` — `setup` y `doctor` (todo al día, salida 0) en HOME y `CLAUDE_CONFIG_DIR` desechables; en `claude -p` 2.1.353 un proyecto con las plantillas carga `AGENTS.md` por el import y con `AGENTS.md` solo bajo otro `CLAUDE.md` no carga; Codex anotado en `docs/verificacion.md`
- [x] 4.5 `openspec validate --strict` y archivar el change — validado y archivado en este commit
- [x] 4.6 RQ-028 ✅ en `docs/REQUIREMENTS.md` — fila marcada en este commit
- [x] 4.7 PR con `Closes #19` y CI en verde — PR #29, `check` en verde
