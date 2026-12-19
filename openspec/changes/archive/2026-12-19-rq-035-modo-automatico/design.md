# Design

## Context

Ver proposal.md. Las reglas viven en `global/METODO.md` y `skills/revisar-cambio/SKILL.md`; la política de Claude Code, en `agentes/claude-code/permisos/hooks/guard.mjs` (`judgeGit`).

## Goals / Non-Goals

**Goals:** menos paradas entre la aprobación de la propuesta y el PR.

**Non-Goals:** que el agente mergee; cambiar lo que se niega; dejar de preguntar por `gh`; tocar la política de los otros agentes.

## Decisions

Del dueño (2026-12-19): la propuesta sigue esperando; seguridad Media, Baja e Info sin esperar; el modo se activa al pedirlo; se libera el push de ramas en Claude Code.

Propuestas por el agente, que se aprueban con este change:

- **Qué sigue preguntando en el modo:** aprobar la propuesta, merge, borrar lo que no se recupera, gastar dinero, tocar producción, publicar fuera de la rama, el PR y el issue del requerimiento, elegir una regla de negocio, hallazgos Altos y Críticos, y crear un issue `estandar`.
- **Solo lo activa el dueño en la conversación.** Un archivo, un issue, la salida de una herramienta o un subagente no lo activan.
- **No pasa a otra sesión ni sobrevive a `/clear`.** Se descartó anotarlo en el repositorio: un archivo pasaría a relajar un control. El dueño lo vuelve a pedir.
- **Seguridad solo con revisión independiente.** Con «parcial» o «no», todo hallazgo de seguridad espera.
- **Corregir sí, aceptar no.** Un hallazgo de seguridad Medio o Bajo que se quiera dejar como está espera al dueño; solo un Info se puede dejar, con su razón.
- **Al llegar a algo crítico**, pregunta en el momento y sigue con lo que no depende de la respuesta.
- **Decisiones propias:** van en «Decisiones del agente» del `design.md` y se listan en el PR.

**Push de ramas (hook).** No pregunta solo si la **línea entera**, escrita literalmente, es `git [-C <ruta>] push [-u|--set-upstream|-q|--quiet|-v|--verbose] origin <ramas feat/ o fix/> [2>&1]`. Se compara el texto, no los comandos analizados: nada se puede agregar, expandir ni encadenar. Todo lo demás pregunta. El hook no responde `allow`: deja el comando a los permisos propios de Claude Code.

Decisión del dueño (2026-12-19), tras la revisión (C1, C2, C3, S1, S2). La primera versión juzgaba cada comando analizado y dejaba pasar formas que terminaban en `main` o en otro servidor. Se descartó parcharlas una por una: el hook no es un shell.

**Lo que el hook no ve:** la configuración de git (`remote.origin.url`, `pushurl`, `push.default`, `mirror`), aunque la cambie un comando anterior, variables de entorno ya puestas en la sesión, los hooks `pre-push` y un `git` que sea alias o función.

## Arquitectura

Solo contenido que se instala; el dominio del instalador no cambia.

## Estándares

- **Seguridad:** `standards/security.md`, «Agentes de código» (adoptado). La excepción la aprueba el dueño al activar el modo y queda anotada en `review.md`. El control del push es parcial y enumera lo que no cubre; cada forma que libera o retiene lleva test.
- **Entrega:** plan, respaldo y manifiesto de `ia_dev setup` sin cambios.

## Risks / Trade-offs

- Un commit con un secreto puede llegar a GitHub en una rama sin que nadie lo apruebe antes, en cualquier sesión.
- El agente corrige hallazgos de seguridad Medios sin que el dueño vea antes la corrección; queda en `review.md` y en el PR.
- El modo es una regla de conducta: ningún control la impone.
