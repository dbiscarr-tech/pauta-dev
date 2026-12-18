# Descubrimiento (2026-10-25)

## Qué es
Fuente única de las reglas, los estándares y las skills de Diego para sus agentes de código, con el instalador (`ia_dev setup`) que los deja disponibles en cada agente.

## Para quién
- **Diego**, que trabaja con varios agentes de código (Claude Code, opencode, Codex, Gemini CLI, Cursor, GitHub Copilot CLI y Windsurf) y en más de un entorno o perfil. Antes dependía de `instalar.sh`, que solo enlazaba Claude Code y opencode y exigía tener el repositorio clonado en `~/Proyectos/ia_dev`.
- **Otros desarrolladores (más adelante)** que quieran instalar el perfil `base` (el catálogo de estándares y las skills genéricas, sin las preferencias personales ni el modelo de venta de Diego).

## Por qué ahora
- Para que cualquier agente de código pueda retomar un change de OpenSpec donde lo dejó otro, todos deben compartir las mismas reglas, estándares y skills con un solo comando y sin pasos manuales por agente.
- **Alternativas:**
  - `instalar.sh` (enlaces simbólicos locales): no funciona sin clonar el repositorio ni escala a 7 agentes con rutas, límites de tamaño y formatos distintos.
  - `morluto/rea` (`npx rea-agents setup`): buen referente de experiencia en CLI (selección de agentes, plan con rutas exactas, aprobación y respaldo), pero empaqueta sus propias reglas y una maquinaria transaccional que aquí sobra.

## Qué se reutiliza
- El contenido ya existente en este repositorio: `global/CLAUDE.md`, el catálogo `standards/`, `products/saas.md`, las 6 skills (`nuevo-proyecto`, `recorrido-arquitectura`, `evaluar-estandares`, `auditar-normas`, `revisar-cambio`, `documentar-entrega`), `commands/document-feature.md` y `agentes/opencode/opencode.jsonc`.
- El gate de calidad (`ci.yml`) de CyberStrategy (RQ-144).
- El diseño de interacción del instalador inspirado en `morluto/rea`.

## Qué falta construir
- **Primera versión (✅ hecha en RQ-001, `v0.1.0`):** paquete `@dbiscarr-tech/ia_dev` en GitHub Packages (desde RQ-012, `pauta-dev` en npm público) con el comando `ia_dev setup`, adaptadores para los 7 agentes, perfiles de contenido (`personal` y `base`) y perfil del agente por variable de entorno, vista previa del plan, respaldos, manifiesto en `~/.ia_dev/manifiesto.json` y retiro de `instalar.sh`.
- **Después:**
  - Archivos de permisos para Codex, Gemini CLI, Cursor, GitHub Copilot y Windsurf equivalentes a la política de `opencode.jsonc` (RQ-002).
  - Comandos `ia_dev uninstall` e `ia_dev doctor` a partir de `~/.ia_dev/manifiesto.json`.
  - Ajustes en adaptadores si en el uso diario molesta que alguna skill aparezca duplicada entre agentes que leen `~/.claude/skills` o `~/.agents/skills`.
  - Publicación en el registro público de npm (con OIDC / trusted publishing y procedencia) cuando se decida abrir el perfil `base`.

## Decisiones abiertas (con recomendación)
- **Cuándo publicar en el registro público de npm:** mantener el paquete privado en GitHub Packages mientras se prueban los 7 agentes en el uso diario; pasarlo a npm público cuando se quiera compartir el perfil `base`. *Nota (2026-11-01, RQ-012): decidido; se publica en npm público como `pauta-dev` (binario `ia_dev`), con procedencia y sin token para instalar.*
- **Siguiente requerimiento priorizado (`RQ-002`):** permisos equivalentes a `opencode.jsonc` en los demás agentes (Codex, Gemini CLI, Cursor, GitHub Copilot y Windsurf).

## Próximos pasos
1. Proponer e implementar `RQ-002` con su change de OpenSpec (`rq-002-permisos-agentes`).
2. Evaluar en el uso diario si sumar al backlog `uninstall` / `doctor` o el ajuste de skills duplicadas.
