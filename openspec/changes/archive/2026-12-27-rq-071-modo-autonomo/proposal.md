## Why

RQ-071 (#124): en trabajos de horas sin Diego delante, la sesión se detiene a pedir aprobaciones sin alternativas, acciones mecánicas y datos que se pueden configurar después. Diego quiere avance en sus proyectos de desarrollo y que solo lo esperen las decisiones reales.

## What Changes

- Nuevo **modo autónomo**, extensión del modo sin pausas. Lo activan dos cosas de Diego: abrir la sesión con `PAUTA_AUTONOMO=1` y pedirlo, con la cola de requerimientos, en un mensaje propio.
- El agente pregunta solo cuando hay **dos o más opciones razonables con consecuencias distintas o algo que no se deshace**. Elegir la cola aprueba el *qué*; la propuesta sigue sola salvo que traiga una regla de negocio nueva, una migración que pierde datos, una dependencia nueva, un cambio de autenticación o permisos, o un cambio al CI, a controles de seguridad, hooks o reglas de agentes.
- Ante la duda pide una **segunda opinión** a un agente sin su conversación y sin saber cuál opción prefiere. No reemplaza a Diego.
- Lo que sí requiere a Diego se **aparca** en el issue o PR con opciones y recomendación, y sigue con otro requerimiento. Al terminar entrega un resumen.
- El agente **mergea a una rama `integracion`**, nunca a `main`, con todos los checks en verde y la Definición de terminado cumplida. Diego pasa `integracion` a `main` con un PR.
- El hook de Claude Code, en este modo, **rechaza en vez de preguntar** y deja pasar solo ese merge, después de comprobar él mismo el destino y los checks.
- **En todos los modos:** preguntar solo cuando hay algo que elegir; segunda opinión ante una duda técnica; seguir con lo que no depende de una pregunta pendiente; y un dato que se configura después no detiene. La propuesta que sigue sola queda solo en el modo autónomo.

## Capabilities

### New Capabilities
- `autonomous-mode`: activación, qué se pregunta, segunda opinión, aparcado, datos configurables y resumen.

### Modified Capabilities
- `routine-questions`: las cuatro reglas generales.
- `agent-privileges`: el merge a `integracion` en modo autónomo.
- `agent-permissions`: comportamiento del hook en modo autónomo.

## Impact

- Reglas: `global/METODO.md` (quedan unos 450 bytes del presupuesto de 16 KB), `global/CLAUDE.md` («Merge: los hago yo»), nuevo `standards/method-autonomous.md`, `standards/method-session.md`.
- Hook: `agentes/claude-code/permisos/hooks/guard.mjs` y `src/claude-permissions.test.ts`.
- Plantilla `skills/nuevo-proyecto/plantillas/ci.yml` y el CI de este repositorio: correr también en los PR a `integracion`.
- `standards/security.md`, `README.md`, `src/content.test.ts`.
- Necesidades: seguridad (privilegios de agentes), entrega (ramas y CI). Lleva revisión de seguridad.
- Solo Claude Code tiene hook; en los demás agentes no hay merge autónomo.

## Decisiones de Diego (2026-12-27)

Las esperas que sobran son las de cosas simples sin opciones y acciones mecánicas; el destino son proyectos de desarrollo, por horas y sin estar pendiente; ante la duda, segunda opinión de otro agente; los datos configurables no detienen.

**Por confirmar al aprobar:** merge a `integracion` y no a `main` (ver design).
