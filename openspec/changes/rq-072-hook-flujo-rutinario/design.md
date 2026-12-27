# Design

## Context

`guard.mjs` decide por cada línea de Bash. `judgeGh` pregunta ante todo `gh` fuera de `GH_READS`. La única excepción de escritura es `WORK_PUSH` (RQ-035, RQ-052): una expresión sobre la línea entera, escrita literal, a la que el hook no responde.

## Goals / Non-Goals

**Goals:** sin preguntas en el flujo rutinario, sin abrir con ello otros destinos ni otras acciones.

**Non-Goals:** merge automático y modo autónomo (RQ-071); las políticas de otros agentes; convertir el hook en una barrera contra un agente que quiera saltarlo.

## Decisions

1. **Línea literal, como `WORK_PUSH`.** Solo `gh …` como línea entera (con `2>&1` opcional): sin encadenar, tuberías, redirecciones, variables, sustituciones ni heredoc. Se descartó relajar `judgeGh` sobre los comandos ya separados, porque dejaría pasar todas esas formas.
2. **Solo desde la carpeta del proyecto.** El `cwd` de la entrada del hook debe ser igual a `CLAUDE_PROJECT_DIR`, y no se admite un `cd` previo. Sin esto, un agente podría clonar un repositorio ajeno y publicar un issue en él sin confirmación. Si falta cualquiera de los dos datos, pregunta.
3. **Lista cerrada de comandos y opciones largas.**
   - `gh issue create` y `gh pr create`: `--title`, `--body`, `--body-file`, `--label`, `--base`, `--head` (solo `feat/`, `fix/`, `docs/`), `--draft`.
   - `gh issue edit <número>` y `gh pr edit <número>`: `--title`, `--body`, `--body-file`, `--add-label`, `--remove-label`, `--base`.
   - `gh project item-add <número> --owner <dueño> --url https://github.com/<mismo dueño>/…`, con `--format json` y `--jq`.
   - `gh project item-edit` con `--id`, `--project-id`, `--field-id` y `--single-select-option-id`.
   - Fuera: `--repo` y `-R`, URL como argumento de `issue` o `pr`, opciones cortas y cualquier otra opción.
4. **Valores:** palabra simple, o entre comillas dobles sin `$`, comillas invertidas, `\` ni salto de línea, o entre comillas simples sin salto de línea.
5. **`docs/`** se suma a `feat|fix` en `WORK_BRANCH_PUSH`.
6. **La regla de conducta queda:** el agente muestra el cuerpo antes del `gh` que lo publica. Sin la confirmación, es el único aviso al dueño.

## Arquitectura

El cambio queda en el hook, que es un archivo de contenido instalado; no toca `src/domain/`.

## Estándares

- «Agentes de código: privilegios y entradas no confiables» (`standards/security.md`): reduce las confirmaciones de acciones hacia afuera. Es una desviación acotada que Diego decide al aprobar esta propuesta.
- «Un comando por acción»: se mantiene.

## Risks / Trade-offs

- [Un agente engañado publica sin que el dueño lo vea antes, también en un repositorio público; `--body-file` puede apuntar a cualquier archivo local] → Riesgo que se acepta. Detrás queda el modo de permisos de Claude Code.
- [El destino de `gh` depende de la configuración del repositorio (`git remote set-url`, `GH_REPO`; en un fork, el PR o issue puede ir al original)] → Igual que la excepción del push; se documenta como límite.
- [Una `@mención` notifica a terceros] → Regla de conducta ya vigente.
- [Un comando fuera de la forma sigue preguntando] → Falla hacia preguntar.

## Migration Plan

`ia_dev setup` en cada carpeta de configuración después del merge. Para volver atrás, instalar la versión anterior.
