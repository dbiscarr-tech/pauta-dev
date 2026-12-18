# Dependencias y herramientas externas

Criterio (`standards/delivery.md`): dependencias maduras, ampliamente adoptadas y las mínimas. El instalador **no tiene dependencias de ejecución**; solo usa módulos de Node.

## Paquetes npm (solo desarrollo)

| Paquete | Para qué |
| --- | --- |
| `typescript` | Tipado y compilación (`tsc`) |
| `eslint` y `typescript-eslint` | Lint |
| `@types/node` | Tipos de la API de Node |

Los tests usan el ejecutor integrado de Node (`node --test`), sin librerías adicionales.

## Runtime

- **Node.js ≥ 24** (`engines` en `package.json`).
- Módulos nativos usados: `node:fs`, `node:path`, `node:os`, `node:crypto`, `node:readline`, `node:util` (`parseArgs`), `node:url`.

## Herramientas externas

| Herramienta | Uso |
| --- | --- |
| **OpenSpec** (`@fission-ai/openspec`) | Gestión de changes (propuesta, specs, diseño, tareas) y validación `--strict`. El CI fija la versión. |
| **GitHub** (Issues, Projects, PR) | Seguimiento de requerimientos y revisión. |
| **GitHub CLI (`gh`)** | Crear issues y PR y mover el tablero de GitHub Project (solo para desarrollar; instalar no lo necesita). |
| **GitHub Actions** | CI (`ci.yml`) y publicación (`release.yml`: publica, genera SBOM CycloneDX y crea el Release). |
| **Dependabot** | Revisión semanal de npm y mensual de Actions. |
| **npm** | `npm ci`, `npm audit`, `npm publish`, `npm sbom`. |

## Agentes de código soportados

Claude Code, opencode, Codex, Gemini CLI, Cursor, GitHub Copilot (CLI) y Windsurf. Las fuentes oficiales y la fecha de verificación de cada uno están en su `agentes/<id>/agente.json`.

## Módulos externos referidos por los estándares

- **`app-kit`** (`dbiscarr-tech/app-kit`): librerías comunes de las apps (ver `standards/shared-kit.md`).
- Stack de referencia de las apps de Diego (`standards/architecture.md`): Next.js, React, TypeScript, Tailwind CSS, PostgreSQL con Drizzle. No son dependencias de este repositorio.
- **Referente de experiencia de CLI:** `morluto/rea` (`npx rea-agents setup`), citado en `docs/00-descubrimiento.md`.
