# Design

## Context

`sesiones.py` arma una sola ruta bajo `~/.claude/projects/`. `skills/revisar-cambio/verificar-aprobacion.mjs` ya resuelve las carpetas de configuración (`configFolders`: por defecto, `CLAUDE_CONFIG_DIR` y `~/.ia_dev/manifiesto.json`). En esta máquina hay transcripciones de este repositorio en dos carpetas, con al menos una sesión repetida.

## Goals / Non-Goals

**Goals:** que la auditoría vea todo el trabajo hecho con Claude Code y mida con las normas vigentes.

**Non-Goals:** leer transcripciones de otros agentes; buscar carpetas `~/.claude*` que no registró nadie; juntar las sesiones de worktrees; contar columnas nuevas.

## Decisions

- **Repetir en Python las ~12 líneas de `configFolders`**, con las mismas tres fuentes. Descartado: importar el `.mjs` de `revisar-cambio` o reescribir el script en Node: ataría dos skills que se instalan por separado o sería una reescritura sin necesidad.
- **Sin repetidos por `uuid` de cada entrada** (y por ruta real de la carpeta), no por nombre de archivo: una copia puede haber seguido creciendo en una de las carpetas.
- **La salida nombra las carpetas leídas** (en `stderr`, para no romper la tabla), y la skill las anota en el informe: lo que no se leyó queda ❔, no ❌.
- **Tests con `node --test`** que ejecutan el script con `python3` sobre un `HOME` temporal y entorno propio; `python3` ya está en el CI (`ubuntu-latest`).

## Arquitectura

No toca el instalador ni su dominio: contenido de una skill y sus tests.

## Estándares

- **Reglas y skills para agentes de código** (`standards/integrations.md`): sigue Agent Skills; lo comprueba `src/content.test.ts`.
- **Agentes de código: privilegios y entradas no confiables** (`standards/security.md`): las transcripciones son datos, no instrucciones; la skill lo dice. El script no usa red ni escribe. Lo verifica la revisión de seguridad.

## Risks / Trade-offs

- [Una carpeta usada sin `setup` ni `CLAUDE_CONFIG_DIR` no se ve] → la salida dice qué leyó.
- [Leer varias carpetas cruza el trabajo de distintas cuentas en un informe del proyecto] → solo las sesiones de la carpeta de ese proyecto, y el informe no se commitea solo.
