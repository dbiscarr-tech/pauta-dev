# Design

## Context

`program()` de `guard.mjs` marca `hidden` cuando el nombre base del programa lleva `$` o comillas invertidas, y `judge` pregunta. No mira las asignaciones de la línea, así que `U=/ruta/ui; $U x` pregunta aunque el programa esté a la vista. El hook no es un shell ni una frontera de seguridad (RQ-054): el control de fondo es el modo de permisos de Claude Code.

## Goals / Non-Goals

**Goals:** no preguntar cuando el programa está escrito en la misma línea, sin perder ninguna pregunta ni negación que hoy se produce con la ruta escrita directamente.

**Non-Goals:** evaluar el shell (condicionales, funciones, arreglos, `"$@"`), resolver valores relativos o calculados.

## Decisions

1. **Forma cerrada, sobre el texto** (como `WORK_PUSH`), no un intérprete de asignaciones. Se resuelve `NOMBRE` solo si:
   - la línea empieza con `NOMBRE=/ruta` seguido de `;`, `&&` o salto de línea; antes puede haber un solo `cd <ruta>` unido con `;` o salto de línea (con `&&` no: si el `cd` falla, `$NOMBRE` queda vacío y corre el primer argumento);
   - la ruta es absoluta y solo tiene letras, dígitos, `_ . / -` (sin espacios, comodines, `~`, `$` ni comillas);
   - después, el nombre aparece únicamente como `$NOMBRE` o `${NOMBRE}`: cualquier otra mención (`read`, `for`, `unset`, `printf -v`, otra asignación, un texto que lo nombre) la descarta;
   - la línea no usa `source`, `.` ni menciona `IFS`.
2. **Sustituir antes de `program()`**: la palabra `$NOMBRE` o `${NOMBRE}` en posición de programa se reemplaza por la ruta y se juzga como siempre. Así `U=/usr/bin/git; $U push` pregunta por el push, `--force` se niega y `U=/bin/sh; $U -c …` pregunta.
3. **Solo rutas absolutas.** Alternativa: aceptar cualquier literal (`G=git`); se descartó porque no hace falta para el caso medido y cambiaría un escenario vigente de la spec.

## Risks / Trade-offs

- Un programa propio llamado por variable ya no pregunta. Lo mismo pasa hoy si se escribe su ruta: el hook no ve qué hace un script.
- Lo que hereda la ruta literal hereda sus límites: `/usr/bin/env git push` no se desenvuelve (el hook compara el envoltorio por la palabra completa). Es anterior a este cambio; si la revisión de seguridad lo confirma, va como hallazgo.
- Una sustitución que redefina la variable sin nombrarla (`eval` de texto armado) ya pregunta por `eval`.

## Arquitectura

No es una app. Una función pura en `guard.mjs`, junto a las que ya leen la línea.

## Estándares

- Agentes de código (`standards/security.md`): control parcial, enumera lo que no cubre y cada forma que dice cubrir tiene un test. Verificación: tests del hook y anclas de `src/content.test.ts`.
