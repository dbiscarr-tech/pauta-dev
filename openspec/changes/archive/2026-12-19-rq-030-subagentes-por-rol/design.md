# Design

## Context

Claude Code 2.1.353. Una definición es un Markdown con frontmatter (`tools`, `model`, `effort`, `autoCompactWindow`, `omitClaudeMd`, entre otros; https://code.claude.com/docs/en/sub-agents). El modelo pedido en la llamada manda sobre el de la definición. Una definición del proyecto (`.claude/agents/`) manda sobre la del usuario con el mismo nombre. `tools` restringe herramientas, no rutas.

## Goals / Non-Goals

**Goals:** fijar herramientas, modelo y esfuerzo por rol, con el instalador actual.

**Non-Goals:** otros agentes de código; restringir por ruta o por comando con hooks en la definición; cambiar la tabla de riesgo o los modelos de revisión.

## Decisions

| Definición | `tools` | `model` | `effort` | Otros |
|---|---|---|---|---|
| `pauta-revisor` | `Read, Grep, Glob, Bash` | `sonnet` | `medium` | |
| `pauta-implementador` | `Read, Grep, Glob, Edit, Write, Bash` | `haiku` | `medium` | `autoCompactWindow: 100000` |

- **Un solo revisor para las dos lentes.** La sesión ya pide el modelo en cada llamada (RQ-027). Dos definiciones solo cambiarían el modelo.
- **Esfuerzo `medium`.** Es con el que se midió el revisor (`docs/evaluacion-revisor.md`) y el predeterminado de Opus y Haiku. `high` en el revisor gastaría más sin una medición que lo respalde.
- **El revisor conserva la shell** (`git diff`, `npm audit`, tests): es un control parcial. No cubre escribir, publicar ni salir a la red por la shell; eso sigue como norma de conducta. El hook de permisos (RQ-002) solo existe con el perfil `personal` y solo mira `Bash`: con `base`, la shell de los dos subagentes queda solo como norma de conducta. Tampoco leer credenciales. Sí cubre edición de archivos, subagentes y conectores, solo en Claude Code y con la definición instalada: otro agente puede cargar `agents/` e ignorar `tools`.
- **Nombres con prefijo `pauta-`.** Evita que un proyecto con un `revisor.md` propio reemplace la definición sin querer. Un repositorio hostil aún puede usar el mismo nombre: antes de pedir la definición, la sesión busca `name: pauta-` en `.claude/agents/` (norma de conducta), y las definiciones de subagentes entran en la fila de seguridad de la tabla de riesgo.
- **Sin `omitClaudeMd`.** Omitiría también las reglas del proyecto, que el implementador necesita. Las reglas globales son unos 25 KB, lejos del tope de 100.000 tokens.
- **`autoCompactWindow: 100000`.** Sobre 100.000 tokens Haiku 5.5 cuesta 5 veces más (https://platform.claude.com/docs/en/models/haiku-5-5/overview). Exige Claude Code 2.1.296; antes se ignora sin error. También aplica si la tarea se escala a otro modelo.
- **Instalador:** igual que los permisos. `agentes/claude-code/subagentes/*.md`; en `agente.json`, `subagentes: { origen, destino: "{dir}/agents" }` (`null` en los demás); en el perfil, `subagentes: true`. `buildDesiredFiles` (`src/domain/desired.ts`) lo resuelve con `addFolder`; manifiesto, respaldo y doctor ya trabajan por archivo.
- **El cuerpo de cada definición es breve** (rol y límites; en inglés, como el método). Los criterios de revisión siguen en `/revisar-cambio` y viajan en el encargo.

## Arquitectura

La regla de qué se instala queda en `src/domain/` (pura); los datos, en `agentes/` y `perfiles/`.

## Estándares

- Integraciones: «Reglas y skills para agentes de código» (`standards/integrations.md`): una sola fuente y campos propios de un agente permitidos. Verificación: un test valida el frontmatter de cada definición.
- Seguridad: «Agentes de código: privilegios y entradas no confiables» (`standards/security.md`): mínimo privilegio y texto leído como dato, escrito en cada definición.
- Entrega: las definiciones van en el paquete (`agentes/` ya está en `files`).

## Risks / Trade-offs

- Que Claude Code lea `agents/` desde `CLAUDE_CONFIG_DIR` no está documentado → se comprueba en una sesión real antes de cerrar.
- Claude Code 2.1.353 en macOS no entrega `Grep` ni `Glob` aunque se declaren: se busca con la shell. Quedan declaradas para las instalaciones que sí las tienen.
- El nombre de un campo cambia y se ignora sin error → prueba real y `claude --debug`.
- La compactación del implementador puede perder detalle del encargo → las tareas son acotadas y la sesión verifica cada una con `check` y el diff.
