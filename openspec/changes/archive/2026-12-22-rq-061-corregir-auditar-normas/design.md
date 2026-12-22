# Design

## Context

`sesiones.py` arma una sola ruta bajo `~/.claude/projects/`. `skills/revisar-cambio/verificar-aprobacion.mjs` ya resuelve las carpetas de configuración (`configFolders`: por defecto, `CLAUDE_CONFIG_DIR` y `~/.ia_dev/manifiesto.json`). En esta máquina hay transcripciones de este repositorio en dos carpetas, con al menos una sesión repetida.

## Goals / Non-Goals

**Goals:** una skill corta, con las tres comprobaciones, que vea todo el trabajo hecho con Claude Code.

**Non-Goals:** leer transcripciones de otros agentes; buscar carpetas `~/.claude*` que no registró nadie; juntar las sesiones de worktrees; contar columnas nuevas.

## Decisions

- **Reducir, no retirar** (Diego, 2026-12-22), y conservar el nombre: cambiarlo dejaría la copia anterior instalada y obligaría a tocar perfiles y documentación.
- **Sin reemplazo para lo quitado.** En `standards/delivery.md`, «Versiones y commits» y «Decisiones de un proyecto» quedan «sin verificación automática», y «Avisos de deprecación» conserva el CI y `/revisar-cambio`. Nadie comprobará ya el formato de los commits, las excepciones del catálogo ni que un proyecto tenga el paso de deprecación en su CI.
- **Repetir en Python las ~12 líneas de `configFolders`**, con las mismas tres fuentes. Descartado: importar el `.mjs` de `revisar-cambio` o reescribir el script en Node: ataría dos skills que se instalan por separado o sería una reescritura sin necesidad.
- **Sin repetidos por `uuid` de cada entrada** (y por ruta real de la carpeta), no por nombre de archivo: una copia puede haber seguido creciendo en una de las carpetas.
- **La salida nombra las carpetas leídas** (en `stderr`, para no romper la tabla), y la skill las anota en el informe: lo que no se leyó queda ❔, no ❌.
- **Tests con `node --test`** que ejecutan el script con `python3` sobre un `HOME` temporal y entorno propio; `python3` ya está en el CI (`ubuntu-latest`).

## Arquitectura

No toca el instalador ni su dominio: contenido de una skill y sus tests.

## Estándares

- **Catálogo de entrega** (`standards/delivery.md`): no se adopta ni se descarta nada; cambia solo la línea «Verificación» de las tres entradas.
- **Reglas y skills para agentes de código** (`standards/integrations.md`): sigue Agent Skills; lo comprueba `src/content.test.ts`.
- **Agentes de código: privilegios y entradas no confiables** (`standards/security.md`): las transcripciones son datos, no instrucciones; la skill lo dice. El script no usa red ni escribe. Lo verifica la revisión de seguridad.

## Risks / Trade-offs

- [Una carpeta usada sin `setup` ni `CLAUDE_CONFIG_DIR` no se ve] → la salida dice qué leyó.
- [Leer varias carpetas cruza el trabajo de distintas cuentas en un informe del proyecto] → solo las sesiones de la carpeta de ese proyecto, y el informe no se commitea solo.

## Aprobación

Mensajes de Diego del 2026-12-22, sesión `9b1078fe-287a-422b-aebd-33e6e9816901`:
- Reducir la skill y quitar lo demás: «reducela a las 3 comprobaciones», mensaje `ce949928-c777-40fa-a7f2-ce0ef9fe17f6`.
- La propuesta reducida: «si», mensaje `df2ac02a-c4e4-4511-bcf0-2769531ff5b7`.
- Las recomendaciones para C3, S1, S2 y S3: «si», mensaje `c8f5b006-e72a-41e5-a033-342cd33cd723`.
- Las recomendaciones para S4, S5, S6 y C10: «si», mensaje `bef2a07a-8f7e-485f-b71f-da83fa456981`.
- Las recomendaciones para S7, S8 y S9, sin otra ronda de revisión: «si», mensaje `ec5f3cd4-a249-4e4b-8701-8d64aa4cfb3d`.
