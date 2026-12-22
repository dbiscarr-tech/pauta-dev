---
name: nuevo-proyecto
description: Crea un proyecto nuevo en ~/Proyectos con git, OpenSpec configurado en español, AGENTS.md y CLAUDE.md, README y documento de descubrimiento; o completa esa estructura en una carpeta que ya existe. Usar cuando Diego quiera empezar una idea o app nueva.
argument-hint: <nombre-en-kebab-case> "<descripción en una frase>"
---

# /nuevo-proyecto

Crea (o completa) la estructura estándar de un proyecto de Diego. Las plantillas están en la carpeta `plantillas/` junto a este archivo (el «Base directory» que muestra la skill al cargarse).

## Datos que hacen falta
- **nombre**: carpeta en kebab-case (p. ej. `grc-tracker`). Si falta, preguntar.
- **descripción**: una frase de qué es la app y para quién. Si falta, preguntar.
- **stack** (opcional): si no se indica, «por definir».
- **tipo de proyecto** (opcional): app web por defecto; si el proyecto es otro de los tipos de «Change types» (infraestructura y configuración, biblioteca compartida, metodología o contenido, análisis o decisión, trámite), reemplazar la línea `Tipo de proyecto` del `AGENTS.md` creado.

## Pasos
1. **Carpeta:** `~/Proyectos/<nombre>`.
   - Si no existe, crearla.
   - Si existe, completarla **sin sobrescribir** ningún archivo que ya esté: antes de escribir cada archivo, comprobar que no existe; si existe, dejarlo y mencionarlo al final.
2. **Git:** si no hay `.git`, correr `git init -b main`.
3. **OpenSpec:** si no existe `openspec/`, correr `openspec init --tools <agentes> --language es --no-animation` en la carpeta, con los agentes que Diego usa (si no dice otra cosa, `--tools claude,codex`; también `opencode`, `gemini`, `cursor`, `github-copilot` y `devin`; la lista vigente, en `openspec init --help`). Eso crea `openspec/`, las skills y comandos `/opsx:*` en `.claude/` (Claude Code) y las skills en la carpeta de cada uno de los otros (p. ej. `.agents/skills/` de Codex). Luego **reemplazar** `openspec/config.yaml` recién creado por `plantillas/config.yaml`.
   - Si `openspec/` ya existía, no tocar su `config.yaml`. Si le faltan las skills de alguno de los agentes que Diego usa (p. ej. `.agents/skills/openspec-*` de Codex), correr `openspec init` solo con los que faltan (p. ej. `openspec init --tools codex --no-animation`; sin `--language`: con `config.yaml` existente falla).
   - Si Gemini CLI está entre los agentes y no existe `.gemini/settings.json`, crearlo con `{"context": {"fileName": ["AGENTS.md", "GEMINI.md"]}}` (sin eso no lee `AGENTS.md`); si ya existe, no tocarlo y avisarlo al final.
4. **Archivos desde las plantillas**, reemplazando `{{NOMBRE}}`, `{{DESCRIPCION}}`, `{{STACK}}` y `{{FECHA}}` (fecha de hoy, AAAA-MM-DD):
   - `plantillas/AGENTS.md` → `AGENTS.md` (las reglas del proyecto, para todos los agentes)
   - `plantillas/CLAUDE.md` → `CLAUDE.md` (solo importa `AGENTS.md`)
   - `plantillas/README.md` → `README.md`
   - `plantillas/REQUIREMENTS.md` → `docs/REQUIREMENTS.md`
   - `plantillas/00-descubrimiento.md` → `docs/00-descubrimiento.md`
   - `plantillas/gitignore` → `.gitignore`
   - `plantillas/npmrc` → `.npmrc` (los scripts de instalación de los paquetes no corren; ver «Dependencias» de `~/.claude/standards/delivery.md`)
   - `plantillas/pull_request_template.md` → `.github/pull_request_template.md`
   - `plantillas/check-deprecations.mjs` → `scripts/check-deprecations.mjs` (lo usa el CI; ver «Avisos de deprecación» de `~/.claude/standards/delivery.md`), **con las mismas condiciones y en el mismo momento que el `ci.yml`**: sin el script el CI falla
   - `plantillas/ci.yml` → `.github/workflows/ci.yml`, **solo si ya existe `package.json` con un script `check`**; si no, el `AGENTS.md` del proyecto lo deja pendiente para el primer commit con código (sin `check`, el CI fallaría en cada PR).
   Si `docs/00-descubrimiento.md` ya existía sin la línea `Aprobado:` y el proyecto no tiene código ni changes, agregar **al final** esa línea (`Aprobado: pendiente`) y las preguntas de la plantilla que le falten, sin cambiar lo escrito.
   Si `openspec/config.yaml` ya existía y le falta la regla de aprobación del descubrimiento (está en `plantillas/config.yaml`), o las reglas viven en `CLAUDE.md`, avisarlo y ofrecer agregarla; solo con el sí de Diego.
   Si el descubrimiento ya venía con fecha en `Aprobado:`, preguntar a Diego si la aprobó; si no, volver a `pendiente`.
   **En una carpeta que ya tiene reglas,** no reescribir nada:
   - con `AGENTS.md` y sin reglas en `CLAUDE.md` (no existe, o solo dice `@AGENTS.md`; p. ej. lo que escribe un framework): si `AGENTS.md` aún no tiene las reglas del proyecto, agregar el contenido de `plantillas/AGENTS.md` **al final** del `AGENTS.md`, sin cambiar lo anterior; crear el `CLAUDE.md` desde su plantilla solo si no existe;
   - con reglas en `CLAUDE.md`: no crear ni cambiar `AGENTS.md` ni `CLAUDE.md`; avisar al final que los otros agentes no leen esas reglas y que `GUIA.md` («Pasar un proyecto a `AGENTS.md`») dice cómo migrar.
5. **Commit** en `main` (es el commit inicial, antes de que exista cualquier PR): `chore: estructura inicial del proyecto`, con el trailer de coautoría que indique la sesión.
6. **No** crear el repositorio en GitHub ni el tablero sin permiso: es visible hacia afuera. Ofrecerlo al final. Si Diego acepta (ahora o más adelante, en la sesión del proyecto), hacer todo junto:
   1. `gh repo create dbiscarr-tech/<nombre> --private --source . --push`
   2. la etiqueta: `gh label create backlog --color C5DEF5 --description "Requerimiento pendiente (docs/REQUIREMENTS.md)"`; si el proyecto tiene productos o áreas, una etiqueta por cada una
   3. el tablero: `gh project create --owner dbiscarr-tech --title "<Nombre legible>"` y `gh project link <número> --owner dbiscarr-tech --repo dbiscarr-tech/<nombre>`
   4. un issue `RQ-xxx: <título>` por cada requerimiento 📋 de `docs/REQUIREMENTS.md`, con la etiqueta `backlog`, un cuerpo breve (qué es, notas, `Detalle en docs/REQUIREMENTS.md (RQ-xxx)`), agregado al tablero (`gh project item-add`) en Todo (`gh project item-edit`)
   5. el enlace `[#N](url)` de cada issue al inicio de las notas de su fila, y la dirección del tablero en las reglas del proyecto; commit en una rama `fix/…` y PR
7. **Cerrar** con: la ruta creada, qué archivos se crearon y cuáles ya existían, y el siguiente paso sugerido (abrir la carpeta en otra ventana de VS Code y completar `docs/00-descubrimiento.md`). Decir que no se propone el primer change hasta que Diego lo apruebe: solo su mensaje permite poner la fecha en `Aprobado:`, nunca el agente por su cuenta.
