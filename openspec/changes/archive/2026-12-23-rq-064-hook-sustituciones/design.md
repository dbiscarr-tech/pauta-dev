# Design

## Context

`scan()` de `agentes/claude-code/permisos/hooks/guard.mjs` marca `commands.doubtful` desde RQ-063 y `decide()` agrega `ask` al final de `strictest()`. Las cinco formas de `proposal.md` no pasan por esa marca.

## Goals / Non-Goals

**Goals:** preguntar ante esas formas; que sea imposible relajar lo que el hook decide hoy.

**Non-Goals:** leer correctamente las formas dudosas; cubrir toda la gramática del shell; convertir el hook en una barrera de seguridad.

## Decisions

Diego aprobó la propuesta («si», 2026-12-22): las preguntas de más por `case`, que lo rebuscado fuera de las cinco formas quede como límite y un solo PR para #105 y #106.

Se reutiliza `doubt()`; no cambia qué se lee como comando. Se marca duda cuando:

1. En un `((` o `$((` tomado como aritmética, el paréntesis interior no se cierra justo antes del `)` final: son subshells.
2. Dentro de comillas invertidas hay una `\``.
3. Dentro de `$( )`, `<( )` o `>( )`, una orden es `case`.
4. Dentro de `$( )`, `<( )` o `>( )`, hay un `(` o `)` sin comillas dentro de `${…}`.
5. Dentro de comillas invertidas, lo que el hook salta como comentario contiene una comilla invertida.

Tras la primera ronda de revisión, Diego decidió cerrar S1 a S6 (y C1 a C3, que las repiten) solo sumando preguntas («si», 2026-12-22): los casos del delta y de la viñeta de `standards/security.md`. En S2 no se pregunta ante toda comilla anidada, sino cuando la línea lleva `'`, `#` o `<<`, para que `"${u:-"x"}"` siga sin pregunta. Lo que aparezca después y sea rebuscado se declara como límite.

Tras la segunda ronda (Diego, «de acuerdo», 2026-12-22): cerrar S7 y S8, dejar S9 y C5 como límite, precisar el delta (S10) y dejar C4 como está.

Tras la ronda corta (Diego, «si», 2026-12-23): S11 queda como límite y el change se archiva con los dos informes cortos tal cual (su rango empieza en el arreglo anterior, acordado).

Se descartó corregir el analizador: puede relajar una decisión (RQ-062 y RQ-063).

El mensaje de la pregunta deja de nombrar solo el heredoc, para que sirva a los dos casos.

## Arquitectura

No es una app. El cambio queda en el hook, sin dependencias ni archivos nuevos.

## Estándares

- Seguridad: `standards/security.md`, «Agentes de código: privilegios y entradas no confiables». El hook sigue siendo un control parcial; se agrega este límite a su entrada. Verificación: `src/claude-permissions.test.ts` y las anclas de `src/content.test.ts`.

## Risks / Trade-offs

- [Queda una forma sin detectar] → se declara como límite; el modo de permisos sigue detrás.
- [Preguntas de más, sobre todo por `case` en `$( )`] → se cuentan sobre los comandos de las sesiones reales; si son frecuentes, se informa a Diego antes de afinar.
