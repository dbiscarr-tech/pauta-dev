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

**Push de ramas (hook).** No pregunta solo si se cumple todo: remoto `origin` escrito; una o más referencias, cada una con destino que calza `^(feat|fix)/[\w./-]+$`; sin origen vacío (`:feat/x` borra); ninguna opción fuera de `-u`, `--set-upstream`, `-q`, `--quiet`, `-v`, `--verbose`; sin opciones globales de `git` salvo `-C`; y sin sustituciones (`$(…)`, comillas invertidas, `$((…))`) ni `xargs` en ese comando, porque lo que agregan no se ve. Todo lo demás pregunta, incluido `git push` a secas, porque el hook no lee la rama actual. El hook no responde `allow` (aprobaría la línea entera): deja el comando a los permisos propios de Claude Code, que en modo automático lo ejecutan.

**Lo que el hook no ve** (además de lo que ya dice el README): la configuración de git (`remote.origin.url`, `pushurl`, `push.default`, `mirror`), variables de entorno como `GIT_SSH_COMMAND` y los hooks `pre-push`.

## Arquitectura

Solo contenido que se instala; el dominio del instalador no cambia.

## Estándares

- **Seguridad:** `standards/security.md`, «Agentes de código» (adoptado). La excepción la aprueba el dueño al activar el modo y queda anotada en `review.md`. El control del push es parcial y enumera lo que no cubre; cada forma que libera o retiene lleva test.
- **Entrega:** plan, respaldo y manifiesto de `ia_dev setup` sin cambios.

## Risks / Trade-offs

- Un commit con un secreto puede llegar a GitHub en una rama sin que nadie lo apruebe antes, en cualquier sesión.
- El agente corrige hallazgos de seguridad Medios sin que el dueño vea antes la corrección; queda en `review.md` y en el PR.
- El modo es una regla de conducta: ningún control la impone.
