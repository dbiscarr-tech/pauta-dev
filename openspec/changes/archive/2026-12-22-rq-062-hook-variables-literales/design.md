# Design

## Context

`program()` de `guard.mjs` marca `hidden` cuando el nombre base del programa lleva `$` o comillas invertidas, y `judge` pregunta. No mira las asignaciones de la línea, así que `U=/ruta/ui; $U x` pregunta aunque el programa esté a la vista. El hook no es un shell ni una frontera de seguridad (RQ-054): el control de fondo es el modo de permisos de Claude Code.

## Goals / Non-Goals

**Goals:** no preguntar cuando el programa está escrito en la misma línea, sin perder ninguna pregunta ni negación que hoy se produce con la ruta escrita directamente.

**Non-Goals:** evaluar el shell (condicionales, funciones, arreglos, `"$@"`), resolver valores relativos o calculados.

## Decisions

1. **Forma cerrada, sobre el texto** (como `WORK_PUSH`), no un intérprete de asignaciones. Antes de mirar, se unen las líneas continuadas con `\`. Se resuelve `NOMBRE` solo si:
   - la línea empieza con `NOMBRE=/ruta` seguido de `;` o salto de línea (no `&&`: `U=/x && a &` asigna en un subshell); antes puede haber un solo `cd <ruta>` unido igual; los únicos blancos son espacio, tabulador y salto de línea;
   - el nombre son una o dos mayúsculas (los shells no tienen variables propias de esa forma);
   - la ruta es absoluta y solo tiene letras, dígitos, `_ . / -`, y no es un programa que ejecuta otro (los envoltorios del hook y `arch`, `caffeinate`, `chroot`, `doas`, `flock`, `ionice`, `script`, `setsid`, `taskpolicy`, `xcrun`, sin distinguir mayúsculas);
   - el nombre aparece después únicamente como `$NOMBRE` o `${NOMBRE}`, y la línea no menciona `IFS`;
   - todos los demás programas de la línea son `$NOMBRE` o uno de una lista corta que no puede cambiar variables del shell: `cd`, `echo`, `cat`, `head`, `tail`, `grep`, `sleep`, `python3`, `jq`, `wc`, `ls`, `true`.

   La primera versión buscaba menciones del nombre y exceptuaba casos; la revisión halló cuatro formas de saltársela (S1 a S4). La lista cerrada deja de perseguir variantes.
2. **Sustituir antes de `program()`**: la palabra `$NOMBRE` o `${NOMBRE}` en posición de programa se reemplaza por la ruta y se juzga como siempre. Así `U=/usr/bin/git; $U push` pregunta por el push, `--force` se niega y `U=/bin/sh; $U -c …` pregunta.
3. **Solo rutas absolutas.** Alternativa: aceptar cualquier literal (`G=git`); se descartó porque no hace falta para el caso medido y cambiaría un escenario vigente de la spec.

## Risks / Trade-offs

- Un programa propio llamado por variable ya no pregunta. Lo mismo pasa hoy si se escribe su ruta: el hook no ve qué hace.
- Una función o un alias del perfil con el nombre de uno de la lista, o un programa que ejecuta otro y no está en la lista de envoltorios, no se ven.
- `/usr/bin/env git push` escrito con la ruta tampoco pregunta (anterior a este cambio; el hook compara el envoltorio por la palabra completa).
- Más líneas siguen preguntando que con la regla amplia; en los comandos medidos quedan 2 de 678.

## Aprobación

Diego aprobó la propuesta el 2026-12-22: «si» (session_id `be4162dd-9f7f-4a8e-b70d-7db47b20edde`, uuid `a4d181cd-9428-40c9-8ab8-c99cbf2c6a6a`).

Tras la revisión, Diego eligió la forma cerrada el 2026-12-22: «aplica a», a «¿Aplico la opción A para corregir S1 a S4 y la paso de nuevo por revisión de seguridad?» (session_id `be4162dd-9f7f-4a8e-b70d-7db47b20edde`, uuid `84140bee-e292-4853-862e-198fa12a3d94`).

## Arquitectura

No es una app. Una función pura en `guard.mjs`, junto a las que ya leen la línea.

## Estándares

- Agentes de código (`standards/security.md`): control parcial, enumera lo que no cubre y cada forma que dice cubrir tiene un test. Verificación: tests del hook y anclas de `src/content.test.ts`.
