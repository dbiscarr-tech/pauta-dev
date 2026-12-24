## Context

Los topics de GitHub ya están puestos. Falta lo que vive en el repositorio y en el paquete.

## Decisions

- **Palabras clave**, en `package.json`: `ai-agents`, `coding-agents`, `ai-coding`, `claude-code`, `codex`, `gemini-cli`, `opencode`, `cursor`, `github-copilot`, `windsurf`, `agents-md`, `agent-skills`, `openspec`, `spec-driven-development`, `context-engineering`, `code-review`, `developer-tools`. Los topics de GitHub se editan fuera del código, así que ningún test comprueba que sigan iguales.
- **Insignias**: versión de npm y licencia de `img.shields.io`; CI con la insignia propia de GitHub de `ci.yml`. No se agrega la de descargas: incluye bots y espejos.
- **Test**: uno en `src/content.test.ts` para las `keywords`, la descripción y el primer párrafo.

## Arquitectura

No cambia el instalador ni su dominio.

## Estándares

- Entrega: «Publicación de paquetes» de `standards/delivery.md`. No cambia cómo se publica; los metadatos salen con la próxima versión.
