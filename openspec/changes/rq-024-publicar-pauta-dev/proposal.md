Tipo: infraestructura y configuración

## Why

RQ-024 (#122). RQ-012 dejó el renombre a `pauta-dev` dentro de este repositorio (parte A); falta la parte B, la tarea 5.9 de RQ-011: que el método sea público, con repositorio propio de historial limpio y primera versión en npm. Lo usa Diego como dueño del paquete; nadie más depende de ello todavía.

Son acciones visibles hacia afuera y difíciles de deshacer (un repositorio público y una versión de npm no se retiran de verdad), así que **cada paso espera la aprobación aparte de Diego**.

## What Changes

- Revisión de datos personales y de secretos sobre lo posterior a RQ-011 (desde 2026-11-01) y sobre el árbol que se publicará.
- Repositorio público `dbiscarr-tech/pauta-dev` con un solo commit inicial (decisión D1 de RQ-011: historial limpio, sin reescribir el de `ia_dev`) y reporte privado de vulnerabilidades activado.
- Publicador de confianza (OIDC) configurado en npmjs.com para ese repositorio y el workflow `release.yml`.
- Primera publicación desde CI con procedencia, y comprobación con `npm audit signatures`.
- Decisión de dónde sigue el desarrollo (issues, tablero, PR) y qué pasa con `ia_dev`.

## Capabilities

### New Capabilities
Ninguna.

### Modified Capabilities
Ninguna. La spec `package-release` ya exige publicar solo desde CI con procedencia; este change la cumple y no la cambia (`skip_specs`).

## Impact

- Seguridad: datos personales en lo que se publica, `SECURITY.md`, reporte privado, publicación sin token guardado (OIDC).
- Entrega: versión `0.3.0` ya está en `package.json`; el tag `v0.3.0` dispara `release.yml`.
- Integraciones: GitHub (repositorio nuevo) y npm (publicador de confianza).
- No toca código ni contenido salvo, si hace falta, la `repository.url` y los enlaces del repositorio nuevo.
