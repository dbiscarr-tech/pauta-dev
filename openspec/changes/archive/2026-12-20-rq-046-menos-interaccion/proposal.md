# Proposal

## Why

RQ-046 (#67): el trabajo con el agente exige demasiada interacción del dueño. Medición del 2026-12-20 en `~/.claude-personal` y `~/.claude-udp` (transcripciones): 99 confirmaciones del dueño en el día (45 + 54), más 8 rechazos, unos 200 min de espera acumulada. El modo `auto` ya resuelve 85-90 % de las llamadas; casi todas las confirmaciones restantes vienen del hook `guard.mjs`, que pregunta por `git push` y por `gh` que escribe. El agente las provoca al encadenar acciones en una línea (`set -e; python3 - <<EOF …; git add …; git commit …; git push`): la regla que deja pasar el push de una rama de trabajo exige la línea literal sola, y de 23 pushes preguntados en personal, como mucho 3 iban solos. Aparte, el contexto medio por turno es de 150-240 k tokens: las tres sesiones más largas de personal sumaron 118 M de los 145 M leídos de caché del día.

## What Changes

- `global/METODO.md`: regla «One action per command»: cada commit, cada push y cada `gh` que escribe va en su propio comando, sin encadenarlo con otras acciones ni meterlo en un script.
- `global/METODO.md` («Model»): el agente avisa al dueño al cerrar una tarea cuando la sesión lleva unas 100 llamadas a herramientas desde el último `/clear`, para que decida `/clear` o `/compact`.
- `standards/security.md` («Agentes de código»): entrada que explica por qué (el hook solo reconoce el push como línea literal) y cómo se cumple.
- El hook (`guard.mjs`) y la spec `agent-permissions` **no cambian**: la regla actual pide confirmación al push encadenado a propósito, porque lo que va antes puede cambiar el destino (`git remote set-url … && git push`).
- La medición del efecto, sobre un día de trabajo con la regla instalada, es el requerimiento aparte RQ-047 (#68); si siguen las confirmaciones por push, ese requerimiento evalúa ampliar el hook.

Fuera de alcance: dejar pasar los `gh` de escritura (issue, PR, tablero) de este repositorio; cambia lo que el hook permite y se decide aparte.

Supuesto a confirmar por el dueño al aprobar: el aviso de contexto usa ~100 llamadas como medida, porque el agente no ve cuántos tokens lleva; en las sesiones medidas, las de 150-240 k por turno tenían entre 150 y 400 turnos.

## Capabilities

### New Capabilities
- `low-interaction`: cómo arma el agente sus comandos para no provocar confirmaciones evitables y cuándo avisa que la sesión es larga.

### Modified Capabilities

## Impact

Reglas del método (`global/METODO.md`), catálogo (`standards/security.md`) y sus tests (`src/content.test.ts`). Necesidades: seguridad (conducta de los agentes) y entrega. Sin dependencias nuevas; el instalador no cambia.
