# CLAUDE.md

Guía para Claude Code en este repositorio. Las preferencias generales de Diego (idioma, principios, flujo) están en `~/.claude/CLAUDE.md`, con los estándares en `~/.claude/standards/` y el modelo de venta en `~/.claude/products/saas.md`; aquí va solo lo propio de este proyecto.

## Qué es

{{DESCRIPCION}}

Estado: descubrimiento ({{FECHA}}). Ver `docs/00-descubrimiento.md`.

Tipo de proyecto: app web (por defecto; otros en «Change types» de `~/.claude/CLAUDE.md`: infraestructura y configuración, biblioteca compartida, metodología o contenido, análisis o decisión, trámite).

## Stack y comandos

{{STACK}}. Completar los comandos (desarrollo, build, lint, typecheck, tests, base de datos) cuando exista el código.

## Requerimientos y flujo de git

- Los requerimientos viven en `docs/REQUIREMENTS.md` (IDs `RQ-xxx`, estados 📋/🔨/⏸/✅/❌): qué y por qué, decisiones y notas.
- El seguimiento va en **GitHub Issues** (cuando el repositorio exista): cada requerimiento pendiente tiene un issue `RQ-xxx: …` con la etiqueta `backlog`, enlazado desde su fila. Un requerimiento nuevo lleva la fila y el issue. Tablero: GitHub Project «{{NOMBRE}}» (dirección por completar): los issues nuevos entran en Todo, pasan a In Progress al crear su rama (`gh project item-edit`) y a Done al cerrarse.
- Cada requerimiento es un change de OpenSpec (`openspec/`, CLI `openspec`, comandos `/opsx:*`) llamado `rq-xxx-nombre-corto`:
  1. crear la rama `feat/RQ-xxx-nombre-corto` y mover el issue a In Progress
  2. proponer el change (proposal, specs, design, tasks) y esperar la aprobación
  3. aplicarlo tarea por tarea
  4. correr `openspec validate --strict` y archivarlo en el mismo PR

  `openspec/specs/<capacidad>/spec.md` guarda la spec viva de cada módulo.
- Commits: `feat(RQ-xxx): …` o `fix: …`. Nunca commitear en `main`; los cambios llegan por PR.
- Antes del PR: la «Definición de terminado» del CLAUDE global. La descripción del PR lleva `Closes #N`; `.github/pull_request_template.md` es su lista para marcar.

## Arquitectura

Por definir cuando exista el código.

Desde el primer commit con código:
- **Gate de calidad:** script `check` en `package.json` (lint, typecheck, tests y build) y `.github/workflows/ci.yml` copiado de `~/.claude/skills/nuevo-proyecto/plantillas/ci.yml`, junto con `scripts/check-deprecations.mjs` (de `plantillas/check-deprecations.mjs`, que el CI necesita).
- **Migraciones que solo agregan,** con un test que falle ante lo que rompe la versión anterior (lista en `~/.claude/products/saas.md`) fuera de una lista explícita.
- **Encabezados de seguridad** en toda respuesta, con un test que falle si se quitan (ver `~/.claude/products/saas.md`).
- **Límites del hosting:** en Vercel, subidas y descargas por debajo de 4,5 MB.
- **Capas** de `~/.claude/standards/architecture.md` («Arquitectura del código»), con esta estructura:
  - `src/app/` y `src/components/` (UI: Tailwind con tokens de color en `globals.css`, claro y oscuro, y `components/ui` con el kit propio, ver `~/.claude/standards/ui.md`)
  - `src/modules/<módulo>/`: `<módulo>.ts` (dominio, reglas puras) y `server.ts` (casos de uso y consultas)
  - `src/infrastructure/` (`database`, `jobs`, `auth`, …), `src/integrations/<proveedor>/` y `src/shared/`
- **Tests de imports** desde el primer módulo: el dominio no importa la base, el ORM, Next ni integraciones; páginas y acciones no importan la base.
- **Test de patrones de interfaz** (`ui-patterns.test.ts`) desde la primera pantalla, según «Pantallas» de `~/.claude/standards/ui.md`.
- **Corre fuera de Vercel:** `output: "standalone"` y un `Dockerfile` desde la primera versión desplegable, según `~/.claude/standards/infrastructure.md`.
