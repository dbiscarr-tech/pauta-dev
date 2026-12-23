# Design

## Context

`scan()` de `guard.mjs` reconoce el delimitador con una expresión que solo admite `[\w.-]+` con un par de comillas, cierra el cuerpo con `line.trim()` y sigue dentro de él las sustituciones. El shell (bash y zsh) toma como delimitador una palabra entera, exige el cierre exacto y delimita el cuerpo antes de expandirlo.

Comprobado el 2026-12-22 contra el hook y bash 3.2 (un `echo` en lugar del comando): delimitador partido, cierre con sangría, `\` al final de una línea del cuerpo, `\\$(…)`, texto tras una sustitución del cuerpo, `a[1<<2]`, `${u:-<<E}` y `<<!`. En los ocho el hook no opina y bash ejecuta.

## Goals / Non-Goals

**Goals:** preguntar ante esas formas y las de su familia; que sea imposible relajar lo que el hook decide hoy.

**Non-Goals:** leer correctamente las formas dudosas; otras diferencias entre el hook y el shell que no vengan de un heredoc; convertir el hook en una barrera de seguridad (sigue sin serlo, y el modo de permisos sigue detrás).

## Decisions

- **Marcar la duda, sin cambiar la lectura.** `scan()` sigue produciendo los mismos comandos y además marca la línea como dudosa; `decide()` agrega `ask` al final de `strictest()`. Así el resultado nunca es menos estricto que el actual, por construcción. Se descartó corregir el analizador: cambia qué se lee como comando y puede relajar una decisión.
- **Forma admitida, no lista de trampas.** Solo no hay duda si: el delimitador es una palabra simple (con comillas opcionales que la envuelven entera o una `\` delante) seguida de espacio, separador o fin; el cierre es una línea exacta (con tabuladores delante solo en `<<-`, o seguida de `)` dentro de `$( )`); no hay antes una línea que solo se le parezca; en un cuerpo sin comillas no hay línea terminada en `\`, `\\` ante una sustitución ni sustitución que pase de su línea; y no queda un heredoc sin cuerpo al cerrar `$( )` o al terminar la línea.
- **`<<` dentro de `${…}` o `[…]`** se marca mirando si la orden en curso tiene una llave o un corchete sin cerrar (cuentan `${` y `[` sin comillas; un `[` suelto sin su `]` también, y solo agrega una pregunta).

- **Contextos donde también hay duda** (tras la primera ronda de revisión, C1 a C3 y S1 a S6; Diego decidió cerrarlos aquí, «si», 2026-12-22): todo heredoc dentro de comillas invertidas; una línea que empieza por el delimitador y lleva `)` dentro de `( )` o `$( )`; un cierre `EOF)` seguido más abajo de una línea exacta; un salto de línea dentro de `${…}` o `[…]` antes del cuerpo; un `<<` en lo que el hook salta como comentario dentro de `${…}` o tras `)`; `<<` partido por una continuación; y un `<<` en una línea con comillas dobles que dejan una `${` abierta. Tras la segunda ronda (S8, S9): un heredoc abierto en `<( )`, `>( )` o `=( )` que se cierra sin cuerpo, y un `)` del cuerpo sin su `(` dentro de `$( )` o `<( )`, salvo en el `$( )` puesto directamente entre comillas dobles (excepción que en bash 3.2 no es segura si después viene una `"` suelta: S11, dejado como límite). Si aparecen formas nuevas, se declaran como límite en vez de perseguirlas.

## Arquitectura

No es una app. El cambio queda en el hook, sin dependencias ni archivos nuevos.

## Estándares

- Seguridad: `standards/security.md`, «Agentes de código: privilegios y entradas no confiables». El hook sigue siendo un control parcial; se agrega este límite a su entrada. Verificación: los tests de `src/claude-permissions.test.ts` y las anclas de `src/content.test.ts`.

## Risks / Trade-offs

- [Queda una forma sin detectar] → la regla admite solo una forma, en vez de enumerar trampas; la revisión de seguridad prueba contra bash y zsh.
- [Preguntas nuevas molestas] → se cuentan sobre los comandos de las sesiones reales antes de cerrar; si son frecuentes, se informa a Diego antes de afinar.
