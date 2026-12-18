# Design

## Context

- Hoy `instalar.sh` crea enlaces simbólicos desde `~/Proyectos/ia_dev` hacia `~/.claude` (reglas, estándares, productos, skills, comandos) y hacia `~/.config/opencode` (reglas y permisos). Solo cubre dos agentes y exige el clon.
- Las reglas (`global/CLAUDE.md`) y varias skills citan rutas absolutas `~/.claude/standards/…` y `~/.claude/products/…`.
- Las skills ya siguen el formato `SKILL.md` con frontmatter YAML, que leen la mayoría de los agentes actuales.
- Referente: `morluto/rea`. Se toma su flujo (selección múltiple sin preseleccionar lo detectado, plan con rutas exactas, aprobación, `--dry-run`, `--yes` solo con alcance explícito, respaldo, verificación al final, respeto de `CLAUDE_CONFIG_DIR`/`CODEX_HOME`/`GEMINI_CLI_HOME`). No se toma su maquinaria transaccional (enlaces duros exclusivos, recuperación por inodo): ia_dev escribe archivos de texto propios, no edita configuración compartida de terceros salvo los permisos de opencode.

## Goals / Non-Goals

**Goals:**
- Un comando, `npx @dbiscarr-tech/ia_dev setup`, que deja las mismas reglas y skills en los siete agentes.
- Perfil de contenido (`personal`, `base`) y perfil del agente (directorio alternativo por variable de entorno).
- No perder nada del usuario: plan, aprobación, respaldo y manifiesto.
- Listo para hacerse público sin rehacerlo: nada personal fuera de `perfiles/personal.json` y del contenido que ese perfil incluye.

**Non-Goals:**
- `uninstall` y `doctor` (quedan para un requerimiento posterior; el manifiesto los habilita).
- Registrar servidores MCP (ia_dev no tiene).
- Editar la configuración general de cada agente (modelo, tema, etc.). Solo reglas, skills, comandos y, donde ya existe en el repositorio, permisos.
- Enlaces simbólicos a un clon (decidido: copia).

## Decisions

### Paquete y comando
- Nombre `@dbiscarr-tech/ia_dev` (GitHub Packages exige el ámbito del dueño), `bin: { "ia_dev": "dist/cli.js" }`, `publishConfig.registry = https://npm.pkg.github.com`.
- Al hacerse público: GitHub Packages pide autenticación incluso para paquetes públicos, así que la versión pública se publica en el registro público de npm con el mismo nombre de ámbito (cambia solo `publishConfig`). Lo fija «Publicación de paquetes» (#46); no se implementa ahora.
- El contenido (`global/`, `standards/`, `products/`, `skills/`, `commands/`, `agentes/`, `perfiles/`) viaja dentro del paquete (`files` de `package.json`). El repositorio sigue siendo la fuente.

### Stack
- Node.js 24 y TypeScript, sin dependencias de ejecución: `node:util` `parseArgs` para los parámetros, `node:readline/promises` para las preguntas, `node:crypto` para los hashes y `node:fs` para copiar.
- Dependencias de desarrollo: `typescript`, `@types/node`, `eslint` y `typescript-eslint`. Tests con `node --test` (Node 24 ejecuta TypeScript directamente), sin framework adicional.
- Justificación (`~/.claude/standards/delivery.md`, «Dependencias»): la selección múltiple con flechas sería la única razón para una librería de preguntas; se resuelve con una lista numerada («1,3,5»), que además es accesible y funciona en cualquier terminal. Si más adelante se quiere selección con flechas, se evalúa `@inquirer/prompts` aparte.

### Capas
- `src/domain/`: reglas puras y testeables sin disco: armar el plan desde (perfil, adaptadores, estado actual de los destinos, manifiesto anterior), decidir crear/reemplazar/respaldar/quitar/bloquear, reescribir rutas.
- `src/infrastructure/`: leer el estado de los destinos (existe, es enlace, a dónde apunta, hash), aplicar el plan, escribir respaldos y manifiesto.
- `src/cli.ts`: parámetros, preguntas y salida. No contiene reglas.

### Adaptadores por agente
Un archivo `agentes/<id>/agente.json` por agente, con: nombre, directorio por defecto y variable de directorio alternativo, reglas, skills, comandos, permisos, fuentes, notas y fecha de verificación. `{dir}` es el directorio del agente ya resuelto. Verificado el 2026-10-25 contra la documentación oficial (tarea 2.1; enlaces en cada `agente.json`):

| Agente (`id`) | Directorio (variable) | Reglas globales | Skills | Comandos | Permisos |
| --- | --- | --- | --- | --- | --- |
| Claude Code (`claude-code`) | `~/.claude` (`CLAUDE_CONFIG_DIR`) | `{dir}/CLAUDE.md` | `{dir}/skills` | `{dir}/commands` | no (los gestiona Claude Code) |
| opencode (`opencode`) | `~/.config/opencode` (ninguna) | `{dir}/AGENTS.md` | `{dir}/skills` | — | `{dir}/opencode.jsonc` |
| Codex (`codex`) | `~/.codex` (`CODEX_HOME`) | `{dir}/AGENTS.md` | `~/.agents/skills` | — | — |
| Gemini CLI (`gemini-cli`) | `~/.gemini` (`GEMINI_CLI_HOME` + `/.gemini`) | `{dir}/GEMINI.md` | `{dir}/skills` | — | — |
| Cursor (`cursor`) | `~/.cursor` (ninguna) | puntero manual en Customize → Rules; reglas completas en `{dir}/ia_dev/AGENTS.md` | `{dir}/skills` | — | — |
| GitHub Copilot CLI (`copilot`) | `~/.copilot` (`COPILOT_HOME`) | `{dir}/copilot-instructions.md` | `{dir}/skills` | — | — |
| Windsurf, hoy Devin Desktop (`windsurf`) | `~/.codeium/windsurf` (ninguna) | puntero en `{dir}/memories/global_rules.md`; reglas completas en `{dir}/ia_dev/AGENTS.md` | `{dir}/skills` | — | — |

Hallazgos de la verificación:
- **opencode:** `OPENCODE_CONFIG_DIR` suma un directorio después del global, no lo reemplaza, así que opencode no tiene perfil del agente.
- **Codex:** lee las skills de usuario solo de `~/.agents/skills`, y `CODEX_HOME` no las mueve. Si existe `AGENTS.override.md`, tapa a `AGENTS.md`, y el plan lo avisa. El límite combinado es de 32 KiB; `global/CLAUDE.md` pesa 8 KiB.
- **Origen de las variables:**
  - `CLAUDE_CONFIG_DIR` está confirmado en el referente, no en la documentación oficial;
  - `GEMINI_CLI_HOME`, en un espejo de la documentación;
  - `COPILOT_HOME`, solo para las instrucciones.
- **Copilot:** se cubre la CLI. Copilot en VS Code y en GitHub tiene su propia configuración y queda fuera.
- **Rutas de skills:** se usa `{dir}/skills` donde el agente lo lee, para que el perfil del agente las mueva junto con las reglas. Solo Codex usa la carpeta compartida `~/.agents/skills`.
- **Cursor:** guarda las reglas de usuario en la configuración de la app, no en un archivo.
- **Windsurf:** limita `global_rules.md` a 6.000 caracteres, y `global/CLAUDE.md` tiene 8.046.

**Reglas por puntero (decisión de Diego, 2026-10-25).** En Cursor y Windsurf se copian las reglas completas a `{dir}/ia_dev/AGENTS.md`, y el agente recibe un texto corto: «Antes de cada tarea, lee y sigue las reglas globales de <ruta>.». En Windsurf el instalador lo escribe en `global_rules.md`, con respaldo si ya existía. En Cursor el plan muestra el texto y dónde pegarlo; es el único paso manual.

**Skills repetidas (decisión de Diego, 2026-10-25).** opencode, Cursor y Windsurf también leen `~/.claude/skills` y `~/.agents/skills`, así que con varios agentes instalados una misma skill, con el mismo contenido, puede aparecer dos veces. Se acepta, y la prueba de punta a punta anota qué agente la muestra repetida. Si alguno molesta, se ajusta su adaptador en un requerimiento posterior.

- `opencode/opencode.jsonc` se mueve a `agentes/opencode/opencode.jsonc`. En la ruta antigua queda un enlace relativo, para que no se rompa el enlace que creó `instalar.sh` en `~/.config/opencode`; se quita junto con `instalar.sh`.

### Estándares y productos: un solo lugar
Se instalan una vez en `~/.claude/standards` y `~/.claude/products` (o en `$CLAUDE_CONFIG_DIR/…`), que es donde los citan las reglas y las skills, aunque Claude Code no esté seleccionado. Así no se reescribe nada en el caso común; la reescritura de rutas solo actúa con un directorio alternativo. Descartado: copiarlos en el directorio de cada agente, porque los duplica siete veces y cada copia necesitaría reescritura.

### Plan, respaldo y manifiesto
- El plan es una lista de operaciones `{ agente, origen, destino, acción, motivo }` con acción `crear | reemplazar | respaldar-y-reemplazar | igual | quitar | bloqueado`. Es el único insumo de la ejecución: lo que se muestra es lo que se hace.
- Respaldo: `<destino>.ia_dev.respaldo-<AAAAMMDD-HHMMSS>`, igual que el sufijo de `instalar.sh` con el prefijo `ia_dev` para distinguirlo.
- Manifiesto: un solo `~/.ia_dev/manifiesto.json`, con una sección por agente y una «común» (estándares y productos). Cada sección guarda la versión, el perfil y `{ ruta: sha256 }`. Es uno solo porque los estándares y la carpeta `~/.agents/skills` se comparten entre agentes. Se decide qué quitar solo en las secciones de los agentes de esta corrida, y nunca un archivo que otra sección todavía registra.
- Enlaces de `instalar.sh` en una carpeta superior (`~/.claude/standards`, `~/.claude/skills/<skill>`): el plan quita el enlace (`desenlazar`) y crea los archivos debajo.
- Enlaces de `instalar.sh`: un destino que es enlace y apunta dentro de un directorio con `global/CLAUDE.md` y `skills/` se considera de ia_dev y se reemplaza; cualquier otro enlace bloquea ese agente.
- Escritura: a un archivo temporal en el mismo directorio y `rename` (atómico en el mismo sistema de archivos). Si falla algo a mitad, se informa qué quedó escrito y dónde están los respaldos; no se intenta deshacer automáticamente (YAGNI; el respaldo permite volver a mano).

### Perfiles de contenido
`perfiles/<nombre>.json`: `{ "nombre", "descripcion", "reglas": "global/CLAUDE.md" | null, "estandares": bool, "productos": bool, "skills": [nombres], "comandos": [nombres], "permisos": bool }`. Un test valida que todo lo nombrado existe en el paquete. Otro test exige que `personal` incluya todas las skills y comandos del repositorio, para que una skill nueva no quede fuera de la instalación sin que nadie lo note. `base` no instala permisos: la decisión 1 enumera solo estándares y skills.

## Arquitectura

No es una app con base ni interfaz web; de `~/.claude/standards/architecture.md` aplica la separación de capas: el dominio (`src/domain/`) no importa `node:fs` ni la CLI, y un test de imports lo comprueba. Módulo dueño: `setup`. Operaciones con nombre: `planSetup` (dominio) y `applyPlan` (infraestructura). Visibilidad, caché y lo derivado no aplican.

## Estándares

| Necesidad | Entrada del catálogo | Cómo se aplica |
| --- | --- | --- |
| Entrega: versiones y commits | `delivery.md` «Versiones y commits» (adoptado) | SemVer en `package.json`, empieza en 0.1.0; commits `feat(RQ-001)` |
| Entrega: cambios publicados | `delivery.md` «Cambios publicados» (adoptado) | GitHub Release con notas generadas al publicar cada versión |
| Entrega: dependencias | `delivery.md` «Dependencias» | Cero dependencias de ejecución; las de desarrollo, justificadas arriba |
| Seguridad: dependencias | `security.md` «Dependencias» (adoptado) | `npm audit` en el CI, Dependabot y SBOM con `npm sbom` al publicar |
| Entrega: publicación del paquete | «Publicación de paquetes», opción A de `/evaluar-estandares`, decidida por Diego el 2026-10-25 (entrada en `delivery.md` por #46) | `release.yml` publica en GitHub Packages con `GITHUB_TOKEN` al crear un tag `v*` y adjunta `npm sbom` al GitHub Release. Al hacerse público: npm con trusted publishing (OIDC) y procedencia. Sin procedencia mientras el repositorio sea privado: npm no la emite para repositorios privados |
| Integraciones: formato de reglas y skills entre agentes | «Reglas y skills para agentes de código», opción A de `/evaluar-estandares`, decidida por Diego el 2026-10-25 (entrada en `integrations.md` por #47) | `global/CLAUDE.md` en Markdown al estilo AGENTS.md, sin sintaxis propia de un agente, copiado con el nombre que espera cada uno. Skills según Agent Skills; se aceptan `argument-hint` y `model` de Claude Code |

## Decisiones de Diego (2026-10-25)

Aprobó la propuesta y las tres recomendaciones:

1. **Qué entra en el perfil `base`:** `standards/` sí; `products/` no (es el modelo de venta de Diego); skills genéricas (`revisar-cambio`, `recorrido-arquitectura`, `evaluar-estandares`, `documentar-entrega`) y ninguna regla global ni comando; `nuevo-proyecto` y `auditar-normas` no, porque dependen de la organización `dbiscarr-tech` y de las normas personales.
2. **Permisos en Codex, Gemini CLI, Cursor, Copilot y Windsurf:** fuera de RQ-001; el instalador solo instala los de opencode (que ya existen) y el plan recuerda la política de permisos del `README.md` para el resto. Un requerimiento posterior los agrega agente por agente.
3. **`instalar.sh` en el equipo de desarrollo:** se retira; para probar un cambio del repositorio sin publicar, `npm run build && node dist/cli.js setup` desde el clon (instala el contenido del clon).

## Risks / Trade-offs

- **Las rutas de los agentes cambian seguido**: Windsurf ya se llama Devin Desktop en su documentación, y las páginas de Codex se mudaron. Por eso los adaptadores son datos, con sus fuentes y la fecha de verificación en cada `agente.json`.
- **Copia en vez de enlace**: editar el repositorio ya no cambia lo instalado al instante → hay que volver a correr `setup`; el manifiesto hace que repetirlo sea barato y sin respaldos inútiles.
- **Paquete privado**: cada equipo necesita un token de GitHub con `read:packages`. `~/.npmrc` guarda solo `${NODE_AUTH_TOKEN}`, y el token llega por esa variable (`gh auth token`, o un token clásico guardado en el gestor de contraseñas). El instalador nunca lo pide ni lo guarda (S1 de `review.md`).
- **Reemplazo de enlaces de `instalar.sh`**: si el usuario tenía un enlace propio con la misma forma, se reemplazaría → la regla exige que apunte a un directorio con la estructura de ia_dev y el plan lo muestra antes de aprobar.
