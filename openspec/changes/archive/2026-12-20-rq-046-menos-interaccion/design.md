# Design

## Context

Medición del 2026-12-20 (UTC) sobre las transcripciones de `~/.claude-personal` y `~/.claude-udp`, cruzando cada llamada con su decisión de permiso:

- 99 confirmaciones del dueño (45 y 54); 94 llevan `hook:PreToolUse` y 5 son `AskUserQuestion`. El modo `auto` aprobó 976 llamadas.
- En personal, 44 de 45 confirmaciones fueron un `git push` o un `gh` que escribe dentro de una línea compuesta; en UDP, 37 pushes, `git add -A && git commit` y `python3 -` con heredoc.
- `WORK_PUSH` (`agentes/claude-code/permisos/hooks/guard.mjs`) solo reconoce el push como línea literal sola, a propósito: la spec `agent-permissions` exige pedir confirmación al push encadenado.
- Contexto medio de 150-240 k tokens por turno en las sesiones largas; los 26 KB de reglas globales pesan poco frente a eso.

## Goals / Non-Goals

**Goals:** que el agente arme sus comandos de modo que el hook no pregunte lo que no hace falta, y que el dueño sepa cuándo conviene limpiar la sesión.

**Non-Goals:** cambiar el hook ni la spec `agent-permissions`; dejar pasar los `gh` de escritura; una allowlist de reglas de permisos (el modo `auto` ya cubre lo que cubriría); medir tokens de los subagentes.

## Decisions

- **No ampliar el hook ahora.** Aprobar `git commit … && git push` abre el caso de que lo anterior de la línea cambie el destino (`git remote set-url`, `GIT_DIR=`, un alias). La regla del agente evita la mayoría de las confirmaciones sin ese riesgo. Si tras medir siguen, se abre otro requerimiento.
- **Regla de conducta, sin control técnico:** ningún hook impone el formato del comando; se declara así en la entrada del catálogo.
- **Sin importar el motivo, la regla no pide saltarse el hook:** la confirmación de un push a una rama que no es de trabajo o de un `gh` que escribe sigue igual.
- **Aviso por llamadas, no por tokens:** el agente no ve su tamaño de contexto. ~100 llamadas es una aproximación tomada de la medición; el dueño la puede ajustar.
- **Quién limpia:** el dueño; `/clear` y `/compact` son suyos y el agente solo avisa, con el estado ya en `tasks.md`.
- **Ubicación:** viñeta «One action per command» en «Workflow» de `METODO.md`; el aviso se agrega a la viñeta «Model», que ya habla de `/clear` y `/compact`.
- **Cuerpo visible (decisión del dueño, 2026-12-20, revisión S1):** con `--body-file` la confirmación del hook solo muestra la ruta, así que el agente muestra el cuerpo o un resumen en la conversación antes del `gh` que publica.
- **Cómo se mide el resultado (decisión del dueño, 2026-12-20):** la regla solo llega a la configuración del dueño tras publicarla, así que la medición no cabe en este change; es RQ-047 (#68): repetir el análisis de transcripciones sobre un día de trabajo (confirmaciones del hook por día y contexto medio por turno), con los scripts del issue #67.

## Estándares

Seguridad: entrada nueva «Un comando por acción» en «Agentes de código» de `standards/security.md`, criterio propio. Su verificación es el test de anclas y la nueva medición. Entrega: la viñeta del aviso va en `METODO.md`, sin entrada propia.

## Arquitectura

Solo contenido; no toca el instalador ni el hook.

## Risks / Trade-offs

- [Es una norma de conducta: nada la impone] → se declara así; la medición posterior dice si funciona.
- [Más llamadas por tarea (commit y push separados)] → cuestan menos que una confirmación y no tienen espera humana.
- [~100 llamadas puede avisar tarde o temprano] → es una aproximación; se ajusta con la medición.
- [`METODO.md` crece] → las viñetas son cortas.
