# AGENTS.md

Guía para los agentes de código en este repositorio (`CLAUDE.md` la importa). Las preferencias generales de Diego (idioma, principios, flujo) están en las reglas globales del agente, con los estándares (`standards/`) y el modelo de venta (`products/saas.md`) en su carpeta de configuración; aquí va solo lo propio de este proyecto.

## Qué es

{{DESCRIPCION}}

Estado: descubrimiento ({{FECHA}}). Ver `docs/00-descubrimiento.md`.

Tipo de proyecto: app web (por defecto; otros en «Change types» de las reglas globales del agente: infraestructura y configuración, biblioteca compartida, metodología o contenido, análisis o decisión, trámite).

## Stack y comandos

{{STACK}}. Completar los comandos (desarrollo, build, lint, typecheck, tests, base de datos) cuando exista el código.

## Requerimientos y flujo de git

- Los requerimientos viven en `docs/REQUIREMENTS.md` (IDs `RQ-xxx`, estados 📋/🔨/⏸/✅/❌): qué y por qué, decisiones y notas.
- El seguimiento va en **GitHub Issues** (cuando el repositorio exista): cada requerimiento pendiente tiene un issue `RQ-xxx: …` con la etiqueta `backlog`, enlazado desde su fila. Un requerimiento nuevo lleva la fila y el issue. Tablero: GitHub Project «{{NOMBRE}}» (dirección por completar): los issues nuevos entran en Todo, pasan a In Progress al crear su rama (`gh project item-edit`) y a Done al cerrarse.
- Antes del primer change, el dueño aprueba `docs/00-descubrimiento.md` en un mensaje propio y se anota la fecha en su línea `Aprobado:`. Sin ella, no se propone el change: se dice y se pide completarlo o aprobarlo. No se exige si el proyecto ya tiene código o changes de OpenSpec. Es una norma de conducta, no un control técnico: no detecta una fecha que escribió otra persona o un agente.
- Cada requerimiento es un change de OpenSpec (`openspec/`, CLI `openspec`, comandos `/opsx:*` o las skills `openspec-*`) llamado `rq-xxx-nombre-corto`:
  1. crear la rama `feat/RQ-xxx-nombre-corto` y mover el issue a In Progress
  2. proponer el change (proposal, specs, design, tasks) y esperar la aprobación
  3. aplicarlo tarea por tarea
  4. correr `openspec validate --strict` y archivarlo en el mismo PR

  `openspec/specs/<capacidad>/spec.md` guarda la spec viva de cada módulo.
- Commits: `feat(RQ-xxx): …` o `fix: …`. Nunca commitear en `main`; los cambios llegan por PR.
- Antes del PR: la «Definición de terminado» de las reglas globales. La descripción del PR lleva `Closes #N`; `.github/pull_request_template.md` es su lista para marcar.

## Arquitectura

Por definir cuando exista el código.

Desde el primer commit con código:
- **Guía de verificación:** `docs/probar-la-app.md`, cómo levantar, probar y limpiar la app; se escribe la primera vez que se prueba y se sigue en las siguientes.
- **Gate de calidad:** script `check` en `package.json` (lint, typecheck, tests y build) y `.github/workflows/ci.yml` copiado de la plantilla `plantillas/ci.yml` de la skill `/nuevo-proyecto`, junto con `scripts/check-deprecations.mjs` (de `plantillas/check-deprecations.mjs`, que el CI necesita).
- **Migraciones que solo agregan,** con un test que falle ante lo que rompe la versión anterior (lista en `products/saas.md`) fuera de una lista explícita.
- **Encabezados de seguridad** en toda respuesta, con un test que falle si se quitan (ver `products/saas.md`).
- **Límites del hosting:** en Vercel, subidas y descargas por debajo de 4,5 MB.
- **Capas** de `standards/architecture.md` («Arquitectura del código»), con esta estructura:
  - `src/app/` y `src/components/` (UI: Tailwind con tokens de color en `globals.css`, claro y oscuro, y `components/ui` con el kit propio, ver `standards/ui.md`)
  - `src/modules/<módulo>/`: `<módulo>.ts` (dominio, reglas puras) y `server.ts` (casos de uso y consultas)
  - `src/infrastructure/` (`database`, `jobs`, `auth`, …), `src/integrations/<proveedor>/` y `src/shared/`
- **Tests de imports** desde el primer módulo: el dominio no importa la base, el ORM, Next ni integraciones; páginas y acciones no importan la base.
- **Test de patrones de interfaz** (`ui-patterns.test.ts`) desde la primera pantalla, según «Pantallas» de `standards/ui.md`.
- **Corre fuera de Vercel:** `output: "standalone"` y un `Dockerfile` desde la primera versión desplegable, según `standards/infrastructure.md`.
