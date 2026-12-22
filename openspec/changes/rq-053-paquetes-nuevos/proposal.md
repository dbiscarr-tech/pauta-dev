# Proposal

Tipo: metodología o contenido

## Why

RQ-053 (#84). La auditoría de IA del 2026-12-21 (`docs/auditoria-ia-2026-12-21.md`, hallazgo A2, en el PR #90) encontró que instalar una dependencia ejecuta código de terceros antes de cualquier revisión: el script `postinstall` de un paquete alucinado o con nombre parecido (typosquatting) corre con el usuario de Diego y puede leer el token de `gh`. Hoy la comprobación del nombre y del publisher y el `--ignore-scripts` solo se exigen en la prueba de concepto; en el flujo normal basta justificar la dependencia en el `design.md`, y el hook no mira `npm`. Decisión de Diego (2026-12-21): abrir este requerimiento primero, por su costo de velocidad casi nulo.

## What Changes

- Un `.npmrc` con `ignore-scripts=true` en este repositorio y en la plantilla de `nuevo-proyecto`; los paquetes que sí necesitan scripts se listan en un comentario del mismo `.npmrc` y se construyen con `npm rebuild <paquete>`.
- Una regla en «Dependencias» de `standards/delivery.md`, para todo el flujo: antes de agregar un paquete se comprueba que existe, su publicador, su antigüedad y sus descargas, y el resultado se anota en el `design.md`.
- El hook `guard.mjs` pregunta ante `npm`, `pnpm` o `yarn` con `add` o `install <nombre>`, y ante `npx`, `pnpm dlx`, `yarn dlx` y `npm exec` de un paquete que no está en `node_modules/.bin`. `npm ci` e `install` sin nombre no preguntan.
- Tests de cada forma que pregunta y de las que siguen sin preguntar.

Fuera de alcance: `npm update` de lo ya instalado, escribir un `.npmrc` en la carpeta personal o en proyectos existentes con `setup`, y limitar el token de `gh` (RQ-054).

## Capabilities

### New Capabilities

### Modified Capabilities
- `agent-permissions`: el hook pregunta al instalar o ejecutar un paquete que no está instalado.
- `project-rules`: la plantilla de un proyecto nuevo trae el `.npmrc` sin scripts de instalación.

## Impact

- `agentes/claude-code/permisos/hooks/guard.mjs` y `src/claude-permissions.test.ts`.
- `.npmrc` (nuevo), `skills/nuevo-proyecto/plantillas/npmrc` y el paso de plantillas de `skills/nuevo-proyecto/SKILL.md`; `standards/delivery.md`; `src/content.test.ts`.
- Toca dependencias y permisos de agentes: lleva revisión de seguridad.
- Costo de velocidad esperado: casi nulo, solo al agregar una dependencia o ejecutar un paquete que no está instalado.
