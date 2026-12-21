# Design

## Context

`WORK_PUSH` (`guard.mjs`) es una expresión regular sobre el texto de toda la línea: si coincide, el hook no opina; si no, juzga cada comando por separado y `git push` pregunta. Se hizo así a propósito: no interpreta la línea, así que nada puede agregarse, expandirse ni encadenarse antes. La medición de RQ-047 muestra que los empujes encadenados (`git add && git commit && git push`, `cd <repo> && git push`) son la parte que sigue preguntando.

## Goals / Non-Goals

**Goals:** que la secuencia habitual de cerrar una tarea (`cd`, `git add`, `git commit -m`, push de rama de trabajo) pase sin confirmación, sin abrir un camino a nada más.

**Non-Goals:** `gh` que escribe, scripts con variables, heredocs de Python, push a otras ramas o remotos, y cualquier análisis de la línea como shell.

## Decisions

1. **Seguir con una expresión regular sobre la línea completa, con una lista cerrada de pasos.** `WORK_PUSH` pasa a `^STEP( && STEP){0,3} && PUSH$`, con `PUSH` igual al actual. Cada `STEP` es literal:
   - `cd <ruta>`: ruta con `[\w./~-]` (sin espacios ni comillas ni `$`).
   - `git add` con `-A`, `-u`, `.` o rutas con `[\w./-]`.
   - `git commit` con `-m`, `-qm` o `-q -m` y un mensaje entre comillas dobles `"[^"$\`\\\n]*"` o simples `'[^'\n]*'`.
   Alternativa descartada: analizar la línea con `commandsOf` y aprobar si todos los comandos son de la lista; es más flexible, pero reabre los riesgos de interpretar (comillas, sustituciones) que la regex evita.
2. **El push va último y es el mismo `PUSH` de hoy.** Así `--force`, `+refspec`, `main`, otro remoto o varias ramas siguen cayendo en la regla de negación o confirmación existente; la regex no los acepta y `judge` los juzga como antes.
3. **El orden y la repetición de los pasos son libres** (hasta tres, en cualquier orden); no se fija `cd`, `add`, `commit` porque cada paso es inocuo por separado y fijar el orden no cierra ninguna vía. Un mensaje vacío (`-m ""`) pasa la regex, pero git aborta el commit y el `&&` corta el push.
4. **`cd` queda dentro porque el patrón medido es `cd <repo> && git push`.** `-C` ya se aceptaba; `cd` no agrega poder: el push va igual a `origin` de ese repositorio y de una rama `feat|fix/`.
5. **`git commit` y `git add` no piden confirmación hoy**; la regex solo evita que, delante de un push, la línea completa pregunte. No se agrega ningún permiso nuevo para ellos solos.

## Risks / Trade-offs

- Un `git add -A` antes del push puede incluir un archivo no deseado, por ejemplo un `.env` sin ignorar, y sale al remoto sin confirmación. Ya ocurría con los comandos por separado; el escaneo de secretos del CI (RQ-043) actúa después de publicar, así que no lo impide. Es un límite declarado, no cubierto.
- `cd`, como `-C`, puede apuntar a cualquier repositorio: su configuración (`pushurl`, `insteadOf`, `core.sshCommand`, hooks de git) puede cambiar el destino del push o ejecutar código. Límite declarado en la cabecera del hook y en `standards/security.md`, sin limitar la ruta (decisión de Diego, 2026-12-21).
- Una regex más larga es más difícil de revisar: se compensa con un test por cada carácter de escape (`;`, `||`, `|`, `$`, comilla invertida, salto de línea, heredoc, `>`) y con la revisión de seguridad.
- Una rama `feat/…` con un mensaje de commit largo y con comillas internas sigue preguntando: es un costo aceptado.

## Arquitectura

No es una app. El hook es el único archivo de lógica que cambia, `guard.mjs`, y sigue como función pura sobre el texto de la línea; `src/architecture.test.ts` no se afecta.

## Estándares

- Agentes de código (`standards/security.md`, «Un comando por acción» y «Agentes de código»): la entrada se actualiza para decir que una secuencia literal `cd`/`git add`/`git commit -m`/push de rama de trabajo no pregunta. Verificación de la entrada: los tests del hook y las anclas de `content.test.ts`.
- Delegación y permisos: criterio propio de este repositorio (RQ-052); no hay entrada del catálogo para un hook de permisos.
