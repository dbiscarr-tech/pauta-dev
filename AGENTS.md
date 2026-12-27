# AGENTS.md

Guía para los agentes de código en este repositorio (`CLAUDE.md` la importa). Las preferencias generales de Diego (idioma, principios, flujo) están en las reglas globales del agente, con los estándares (`standards/`) y el modelo de venta (`products/saas.md`) en su carpeta de configuración (en este repositorio, `standards/` y `products/` son la fuente de esas copias); aquí va solo lo propio de este proyecto.

## Qué es

Fuente única de las reglas, los estándares y las skills de Diego para sus agentes de código, con el instalador que los deja disponibles en cada agente.

Estado: `pauta-dev` publicada en npm (RQ-024; la versión, en `package.json`); el desarrollo sigue en `dbiscarr-tech/pauta-dev` (`docs/decisiones.md`). Ver `docs/00-descubrimiento.md` y `docs/REQUIREMENTS.md`.

Tipo de proyecto: metodología o contenido (ver «Change types» en `global/METODO.md`).

## Stack y comandos

Contenido en Markdown y JSON; instalador en Node.js 24 y TypeScript (RQ-001). Instalar lo que hay en el clon: `npm ci && npm run build && node dist/cli.js setup`.

## Requerimientos y flujo de git

- Los requerimientos viven en `docs/REQUIREMENTS.md` (IDs `RQ-xxx`, estados 📋/🔨/⏸/✅/❌): qué y por qué, decisiones y notas.
- El seguimiento va en **GitHub Issues** (los `ia_dev#N` son del repositorio anterior, privado): cada requerimiento pendiente tiene un issue `RQ-xxx: …` con la etiqueta `backlog`, enlazado desde su fila. Un requerimiento nuevo lleva la fila y el issue. Tablero: GitHub Project «pauta-dev» (número 14, privado): los issues nuevos entran en Todo, pasan a In Progress al crear su rama (`gh project item-edit`) y a Done al cerrarse.
- Cada requerimiento es un change de OpenSpec (`openspec/`, CLI `openspec`, comandos `/opsx:*` o las skills `openspec-*`) llamado `rq-xxx-nombre-corto`:
  1. crear la rama `feat/RQ-xxx-nombre-corto` y mover el issue a In Progress
  2. proponer el change (proposal, specs, design, tasks) y esperar la aprobación
  3. aplicarlo tarea por tarea
  4. correr `openspec validate --strict` y archivarlo en el mismo PR

  `openspec/specs/<capacidad>/spec.md` guarda la spec viva de cada módulo.
- Commits: `feat(RQ-xxx): …` o `fix: …`. Nunca commitear en `main`; los cambios llegan por PR.
- Antes del PR: la «Definición de terminado» de las reglas globales. La descripción del PR lleva `Closes #N`; `.github/pull_request_template.md` es su lista para marcar.

## Arquitectura

No es una app: es la fuente de configuración que se instala en cada agente de código (ver `README.md`). Las carpetas `global/`, `standards/`, `products/`, `skills/` y `commands/` son el contenido. `agentes/` y `perfiles/` dicen dónde y qué se instala, y `src/` es el instalador `pauta-dev setup`, que copia el contenido en cada agente.

- Se edita aquí, nunca en la carpeta de configuración de un agente (`~/.claude`, la de `CLAUDE_CONFIG_DIR` u otra): allá hay copias, que `setup` reemplaza (y respalda si las editaste).
- El dominio del instalador (`src/domain/`) son reglas puras: no lee disco, no pregunta y no conoce la CLI (lo comprueba `src/architecture.test.ts`).
- Una skill nueva va en `skills/<nombre>/SKILL.md`, según Agent Skills (`standards/integrations.md`), en `perfiles/personal.json` y con una fila en la tabla del `README.md`. `src/content.test.ts` lo verifica.
- Un estándar nuevo sigue el formato de `standards/README.md` y llega por un issue con la etiqueta `estandar`.
- `.claude/`, `.agents/` y `openspec/` son del flujo de OpenSpec de este repositorio y no van en el paquete (`files` de `package.json`).

Gate de calidad: `npm run check` (lint, typecheck, tests con `node --test` y build) y el mismo `check` en `.github/workflows/ci.yml`, más `openspec validate --all --strict` y `npm audit`.
