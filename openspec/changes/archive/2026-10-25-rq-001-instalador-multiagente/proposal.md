# Proposal

## Why

RQ-001 (#44). Hoy `instalar.sh` enlaza esta carpeta solo en Claude Code y opencode, y exige tener el repositorio clonado en `~/Proyectos/ia_dev`. Para que cualquier agente de código tome un change donde lo dejó otro, las mismas reglas y skills tienen que estar en todos los agentes que se usan, instaladas con un comando y sin pasos manuales por agente. Además, el contenido está pensado para publicarse: hace falta poder instalar una parte genérica sin las preferencias personales de Diego.

El referente es `morluto/rea` (`npx rea-agents setup`): elegir agentes, revisar el plan con las rutas exactas, aprobar, y que el instalador escriba con respaldo.

Decisiones de Diego (2026-10-25):
- Paquete npm **privado en GitHub Packages**, pensado para hacerse público más adelante.
- Agentes: **Claude Code, opencode, Codex, Gemini CLI, Cursor, GitHub Copilot y Windsurf**.
- «Perfil» significa **las dos cosas**: un perfil de contenido (qué se instala) y un perfil del agente (en qué directorio de configuración del agente se instala).
- El contenido se **copia desde el paquete** (con vista previa y respaldo); actualizar es volver a correr `setup`. No se usan enlaces simbólicos a un clon.

## What Changes

- Nuevo paquete `@dbiscarr-tech/ia_dev` con el comando `ia_dev`, publicado en GitHub Packages (`npm.pkg.github.com`). Se usa con `npx @dbiscarr-tech/ia_dev setup`.
- `ia_dev setup`:
  - ofrece los siete agentes en una selección múltiple (los detectados aparecen marcados como detectados, no seleccionados);
  - pide el perfil de contenido (`personal` o `base`; `personal` por defecto);
  - arma un plan con cada archivo que copia, crea o reemplaza y su ruta exacta, lo muestra y pide aprobación antes de escribir;
  - respalda todo archivo existente que vaya a reemplazar y deja un manifiesto de lo instalado;
  - admite `--agente <id>` (repetible), `--perfil <nombre>`, `--dry-run` y `--yes` (este último solo con `--agente` explícito).
- Perfil de contenido: archivos `perfiles/<nombre>.json` que dicen qué partes se instalan (reglas globales, estándares, productos, skills, comandos, permisos). `personal` es lo que instala hoy `instalar.sh`; `base` excluye las preferencias personales; qué entra exactamente en `base` está en «Decisiones de Diego» del design.
- Perfil del agente: el instalador respeta la variable de entorno con que cada agente cambia su directorio de configuración (p. ej. `CLAUDE_CONFIG_DIR`, `CODEX_HOME`, `GEMINI_CLI_HOME`); con ella definida instala ahí y no en el directorio por defecto.
- Un adaptador por agente (datos, no código aparte): dónde lee sus reglas globales, sus skills, sus comandos y sus permisos.
- `instalar.sh` se reemplaza por `ia_dev setup`; el `README.md` y la `GUIA.md` pasan a explicar el comando nuevo y la tabla de agentes llega a siete.
- Gate de calidad del repositorio: `package.json` con `npm run check` y `.github/workflows/ci.yml`.

## Capabilities

### New Capabilities
- `agent-setup`: instalación de las reglas, estándares, skills, comandos y permisos en cada agente seleccionado, con plan, aprobación, respaldo y manifiesto.
- `setup-profiles`: perfiles de contenido (qué se instala) y perfiles del agente (dónde se instala).

### Modified Capabilities
<!-- Ninguna: no hay specs previas en este repositorio. -->

## Impact

- **Código nuevo:** `package.json`, `src/` (CLI de Node.js en TypeScript), `perfiles/`, `agentes/` (adaptadores y permisos por agente; `opencode/opencode.jsonc` se mueve a `agentes/opencode/`).
- **Se retira:** `instalar.sh` (al final, cuando `setup` lo cubre entero).
- **Documentación:** `README.md`, `GUIA.md` y la línea 3 de `global/CLAUDE.md` (cómo se instala).
- **Necesidades** («Proceso en cada funcionalidad» de `~/.claude/standards/README.md`):
  - **entrega:** versionado, publicación del paquete y notas de versión;
  - **seguridad:** dependencias del paquete y escritura en archivos de configuración del usuario (respaldo, no seguir enlaces inesperados);
  - **integraciones:** el formato de reglas y skills que lee cada agente (`AGENTS.md`, `SKILL.md` y los propios de cada uno).
- Sin API HTTP, datos, identidad, observabilidad ni interfaz web.
