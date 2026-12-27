## Why

RQ-073 (#127): el paquete y el repositorio se llaman `pauta-dev`, pero el comando que queda instalado sigue siendo `ia_dev` (RQ-012 dejó el binario fuera de alcance). Quien instala `pauta-dev` debe poder escribir `pauta-dev setup`, sin romper las instalaciones que ya usan `ia_dev`.

## What Changes

- El paquete expone dos comandos sobre el mismo programa: `pauta-dev` (el nombre que se documenta) e `ia_dev` (alias).
- El alias no avisa al usarse y no tiene fecha de retiro: quitarlo será un requerimiento aparte.
- Lo que el usuario lee pasa a decir `pauta-dev`: ayuda y mensajes del instalador y de `doctor`, aviso de deriva al iniciar sesión, reglas, estándares, README, `docs/uso.md` y `SECURITY.md`.
- Los nombres internos no cambian: `~/.ia_dev/` (manifiesto y respaldos), `ia_dev.rules`, `ia_dev.toml` y las carpetas `ia_dev/` de Cursor y Windsurf. Renombrarlos pide migrar instalaciones y no cambia nada para quien usa el comando.
- Los documentos históricos (descubrimiento, auditorías, decisiones, changes archivados) quedan como están.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `package-release`: el paquete expone `pauta-dev` y conserva `ia_dev`.
- `installation-doctor`: los comandos que `doctor` y el aviso de deriva nombran pasan a `pauta-dev`.

Las demás specs que escriben `ia_dev setup` en sus escenarios siguen siendo ciertas por el alias.

## Impact

- `package.json` y `package-lock.json` (`bin`), `src/cli.ts`, `src/doctor-text.ts`, el hook `drift.mjs`, comentarios de los archivos de permisos y skills, contenido instalable y documentación.
- Necesidades: entrega (versiones y publicación de paquetes). Sin API, datos, identidad, interfaz ni dependencias nuevas.
- `npx pauta-dev@latest setup` sigue funcionando.
