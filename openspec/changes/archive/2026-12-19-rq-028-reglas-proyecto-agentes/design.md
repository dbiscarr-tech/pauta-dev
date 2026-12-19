# Design

## Context

- Claude Code (documentación de memoria, leída el 2026-12-19): desde la 2.1.277 lee `AGENTS.md` por sí solo **únicamente** si no hay `CLAUDE.md` en la carpeta ni más arriba, y no en todas las sesiones. Recomienda un `CLAUDE.md` con `@AGENTS.md`; el enlace simbólico tiene problemas en Windows y las herramientas de edición no escriben a través de él.
- Codex (mismo día, leído como resumen: **sin confirmar**): lee un archivo por carpeta (`AGENTS.override.md`, `AGENTS.md` o un nombre alternativo), no importa con `@`, y deja de sumar archivos al llegar a 32 KiB (`project_doc_max_bytes`), al parecer contando también las reglas globales. No está instalado en este equipo.
- Las reglas globales instaladas del perfil `personal` miden unos 22,5 KB: quedan unos 10 KB para el proyecto.
- OpenSpec 1.13.2: `--tools claude,codex` crea `.claude/` y `.agents/skills/` (probado en una carpeta desechable).

## Goals / Non-Goals

**Goals:** que un proyecto nuevo se retome igual en Claude Code y en Codex, con una sola fuente de reglas.

**Non-Goals:** migrar proyectos existentes; acortar las reglas globales (RQ-031) o las de un proyecto grande; subagentes por agente (RQ-030); cambiar el instalador.

## Decisions

1. **`AGENTS.md` es la fuente y `CLAUDE.md` la importa.** Se descartó dejar solo `AGENTS.md`: depende de la versión y de que no haya otro `CLAUDE.md` más arriba. Se descartó el enlace simbólico (ver Context) y dos archivos con el mismo contenido (se separan).
2. **OpenSpec con `claude,codex`.** `.agents/skills/` es la carpeta que también leen otros agentes. Otras herramientas se agregan cuando se usen.
3. **Plantilla neutral:** nombra «las reglas globales del agente», `standards/` y `products/` «en su carpeta de configuración», y las plantillas de la skill por su nombre, sin `~/.claude/`. El archivo se comparte en git entre agentes.
4. **El método nombra la convención una sola vez** («the project's rules: `AGENTS.md`, imported by `CLAUDE.md`; a project with only `CLAUDE.md` keeps them there») y después dice «project rules». Así no crece el archivo global.
5. **Completar una carpeta existente** sigue sin sobrescribir:
   - con `AGENTS.md` y sin reglas en `CLAUDE.md` (no existe o solo importa `AGENTS.md`; p. ej. lo que escribe Next.js): se agregan las reglas del proyecto al final de `AGENTS.md`, sin tocar lo que hay, y se crea el `CLAUDE.md` si falta;
   - con reglas en `CLAUDE.md`: no se toca ninguno; la skill informa y apunta a `GUIA.md`.
6. **Texto de terceros (decisión del dueño, S1 y S2):** el método dice que el bloque que escribe una herramienta en `AGENTS.md` o `CLAUDE.md` es dato, no regla del proyecto. Reduce el riesgo, no lo elimina: el agente sigue leyéndolo.
7. **`openspec/` ya existente (C3):** la skill agrega las skills de Codex sin tocar `config.yaml`.
8. **Tamaño:** un test comprueba que las reglas instaladas más la plantilla `AGENTS.md` caben en 32 KiB.

## Arquitectura

Solo contenido y su test (`src/content.test.ts`); el dominio del instalador no cambia.

## Estándares

- «Reglas y skills para agentes de código» (`standards/integrations.md`): reglas en Markdown al estilo `AGENTS.md`, sin sintaxis propia de un agente. La única excepción es el `@AGENTS.md` del `CLAUDE.md`, que es de Claude Code.

## Risks / Trade-offs

- [No hay Codex en este equipo] → la carga real en Codex queda como `pending pilot` en `docs/verificacion.md`; no se da por probada.
- [Proyectos existentes con reglas de 40–62 KB superan el límite de Codex] → fuera de alcance; `GUIA.md` lo advierte al migrar.
- [La primera sesión en un proyecto puede pedir aprobar imports] → no aplica a un archivo dentro de la carpeta.
