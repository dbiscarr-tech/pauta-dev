# Proposal

Tipo: metodología o contenido

## Why

RQ-049 (#71): tras aprobar una propuesta, aplicar, revisar y abrir el PR generan casi todas las interrupciones de trámite (RQ-048). Una opción es entregar el requerimiento aprobado a un trabajador no interactivo (`claude -p`) con límites, que devuelve un PR para revisar. El estudio de orquestación (`docs/evaluacion-orquestacion.md`) midió que delegar costó el doble y tardó casi 5 veces más, así que el lote solo se justifica si saca al dueño del medio sin empeorar la calidad. Antes de adoptarlo se mide, como en RQ-044 y RQ-045.

## What Changes

- Un piloto con dos requerimientos de solo documentación o método, de tamaño parecido y ya aprobados: A en un lote (`claude -p` en un worktree) y B en una sesión normal. Se compara: preguntas al dueño, costo, tiempo y hallazgos de la revisión independiente (código con Sonnet y seguridad con Opus, lanzada después por una sesión limpia, no por el trabajador).
- El resultado se escribe en `docs/evaluacion-comportamiento.md` (sección «Lote sin preguntas (RQ-049)») con la decisión: se adopta solo si sale mejor y entonces como requerimiento aparte; si no, se descarta con el resultado anotado (fila de RQ-049 en ❌ o ✅ según corresponda).
- No cambia reglas, skills, hooks ni el instalador: es una medición. Las banderas de `claude -p` (`--permission-mode auto`, `--permission-prompts none`, `--max-budget-usd`, `--output-format json`; `--max-turns` no aparece en `claude -p --help` de la 2.1.353) se verifican al medir y se anota qué resultó cierto.

## Capabilities

### New Capabilities

### Modified Capabilities

Ninguna: sin capacidades ni spec (`skip_specs: true`), porque no cambia ningún requisito del método.

## Impact

`docs/evaluacion-comportamiento.md`, `docs/REQUIREMENTS.md` y el issue #71. El trabajador de la corrida A edita, commitea, empuja su rama `feat/` y abre el PR, sin mergear, sin empujar a `main` y sin credenciales de producción; es un rol distinto de `pauta-implementador`. Fuera de alcance: producción, el trabajo de UDP en VM, el hook `PermissionRequest`, las tareas programadas en la nube y el modo automático «de fábrica».
