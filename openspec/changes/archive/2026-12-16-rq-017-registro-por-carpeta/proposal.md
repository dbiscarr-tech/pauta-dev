## Why

RQ-017 (#102): el manifiesto de `ia_dev setup` guarda una sola instalación por agente, así que instalar en una segunda carpeta de configuración (`CLAUDE_CONFIG_DIR`, otra cuenta) planea borrar lo instalado en la primera. Además, al actualizar un archivo que no editaste no queda copia, y no hay cómo volver a la instalación anterior.

## What Changes

- El manifiesto registra cada instalación por agente **y carpeta**: instalar en una carpeta no cambia ni borra lo de otra.
- Un manifiesto anterior se lee sin pasos manuales: cada sección se asigna a la carpeta donde están sus archivos.
- `ia_dev doctor` revisa todas las carpetas registradas, con independencia de las variables de entorno del momento.
- `ia_dev setup` respalda **todo** archivo antes de reemplazarlo o quitarlo, también las versiones anteriores de ia_dev sin editar.
- Los respaldos pasan de estar junto al original a una carpeta por instalación, `~/.ia_dev/respaldos/<AAAAMMDD-HHMMSS>/`.
- El plan avisa cuando un archivo que va a escribir también pertenece a la instalación de otra carpeta (p. ej. las skills de Codex en `~/.agents/skills`).

Decisiones de Diego (2026-12-16): respaldos en una sola carpeta por instalación; los archivos que se quitan también se respaldan.

Fuera de alcance: comando para restaurar o desinstalar, limpieza de respaldos antiguos y mover los respaldos ya creados.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `agent-setup`: respaldo de todo lo reemplazado o quitado, su ubicación, y manifiesto por carpeta.
- `installation-doctor`: diagnóstico de todas las carpetas registradas.

## Impact

- Código: `src/domain/{plan,doctor,types}.ts`, `src/setup.ts`, `src/doctor.ts`, `src/infrastructure/filesystem.ts`, `src/{plan,doctor}-text.ts` y sus tests.
- Documentación: `README.md`.
- Sin dependencias nuevas.
- Necesidades: **datos** (formato del manifiesto, que una versión anterior debe poder seguir leyendo en el caso de una sola carpeta), **seguridad** (las copias pueden contener secretos de la configuración del usuario) y **entrega** (cambio visible en un paquete publicado).
