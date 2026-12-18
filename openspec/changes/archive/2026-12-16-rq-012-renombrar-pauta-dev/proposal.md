## Why

RQ-012 (#83), que sigue de RQ-011 (tarea 5.9): el método ya se puede compartir, pero el paquete se llama `@dbiscarr-tech/ia_dev`, vive en GitHub Packages y exige un token de lectura a quien lo instala. Para otros desarrolladores, instalar debe ser `npx pauta-dev@latest setup`, sin configurar nada.

## What Changes

Decisiones de Diego (2026-11-01): nombre `pauta-dev` (repositorio `dbiscarr-tech/pauta-dev` y paquete `pauta-dev` en npm público); el binario sigue siendo `ia_dev`; el repositorio nuevo parte de un solo commit inicial y el actual queda archivado y privado; la publicación sale de CI con trusted publishing (OIDC) y procedencia, según `standards/delivery.md`.

- `package.json`: nombre `pauta-dev` (sin scope), repositorio, `homepage` y `bugs` del repositorio nuevo, sin `publishConfig` de GitHub Packages.
- `.github/workflows/release.yml`: publica en el registro público de npm con `id-token: write` y procedencia, sin `GITHUB_TOKEN` ni `packages: write`; conserva la comprobación tag = versión, el SBOM y el GitHub Release.
- README, `docs/uso.md`, `docs/dependencias.md`, `docs/00-descubrimiento.md` y `GUIA.md`: la instalación pasa a `npx pauta-dev@latest setup`; se quita la configuración del token de lectura.
- Skills y estándares que nombran el repositorio `dbiscarr-tech/ia_dev` para abrir issues `estandar` apuntan a `dbiscarr-tech/pauta-dev`.
- **BREAKING** para quien instalaba `@dbiscarr-tech/ia_dev` desde GitHub Packages: el paquete nuevo es otro nombre. Solo lo usa Diego, que actualiza con el comando nuevo.
- Fuera de alcance, con aprobación aparte de Diego: crear el repositorio público, publicar el paquete, archivar el repositorio actual y mover los issues y el tablero. Renombrar el binario `ia_dev`.

## Capabilities

### New Capabilities
- `package-release`: cómo se nombra, se instala y se publica el paquete (registro público, sin token para instalar, publicación solo desde CI con procedencia).

### Modified Capabilities
- `agent-setup`: la instalación ya no depende de un paquete privado; el instalador sigue sin escribir ni pedir credenciales.

## Impact

- Necesidades que toca: entrega (nombre, registro y publicación del paquete; `~/.claude/standards/delivery.md`, «Publicación de paquetes») y seguridad (publicación sin secretos guardados; `security.md`). No toca API, datos, identidad, observabilidad, integraciones ni interfaz con pantallas.
- Código y contenido: `package.json`, `package-lock.json`, `.github/workflows/release.yml`, `src/package.test.ts`, README, `docs/` y `GUIA.md`, dos skills y `standards/`.
