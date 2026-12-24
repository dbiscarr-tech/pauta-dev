Tipo: metodología o contenido

## Why

RQ-066 (#111): el repositorio y el paquete casi no se encuentran si no se conoce el nombre: `package.json` no tiene `keywords` y ni su descripción ni el comienzo del `README.md` dicen «AI».

## What Changes

- `package.json`: `keywords` con la misma lista que los topics de GitHub, y `description` con «AI coding agents».
- `README.md`: el primer párrafo dice «AI coding agents», nombra los agentes soportados y `AGENTS.md`; bajo el título, insignias de npm, CI y licencia.
- Decisión de Diego (2026-12-24): aplicar estas recomendaciones. La descripción, el sitio web y los 17 topics de GitHub ya se aplicaron, fuera del código.
- Fuera de alcance: la imagen para compartir (la sube Diego), enlaces externos y listas de terceros, `CONTRIBUTING.md` y publicar la versión que muestra los cambios en npm.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `shareable-method`: los metadatos con que se encuentra el paquete.

## Impact

- `package.json`, `README.md`, `src/content.test.ts`.
- Entrega (metadatos del paquete publicado).
- Las insignias cargan imágenes de `img.shields.io` y GitHub al mirar el `README.md`; el paquete no las ejecuta ni suma dependencias.
