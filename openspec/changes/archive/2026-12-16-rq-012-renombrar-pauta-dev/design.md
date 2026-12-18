## Context

`package.json` se llama `@dbiscarr-tech/ia_dev`, tiene `publishConfig` hacia GitHub Packages y `repository` apunta a `dbiscarr-tech/ia_dev`. `.github/workflows/release.yml` publica con `GITHUB_TOKEN` y `packages: write`; su cabecera ya anticipa el paso al registro público. `src/package.test.ts` comprueba hoy `files` y el binario `ia_dev`. El README y `docs/uso.md` explican cómo dar a npm un token `read:packages`. El estándar `standards/delivery.md` («Publicación de paquetes») define el camino público: npm con trusted publishing (OIDC) y procedencia.

## Goals / Non-Goals

**Goals:**
- Que `npx pauta-dev@latest setup` funcione sin configuración previa.
- Que la publicación salga solo de CI, con procedencia y sin secretos guardados.
- Que nada en el repositorio siga pidiendo el token de lectura ni nombrando el paquete viejo.

**Non-Goals:** crear el repositorio público, publicar y archivar el actual (acciones aparte, con aprobación aparte de Diego); mover issues y tablero; renombrar el binario `ia_dev`; traducir estándares y skills.

## Decisions

1. **Paquete sin scope, `pauta-dev`.** Un paquete con scope necesita `--access public` y es menos directo de escribir; `npx pauta-dev` es lo que más se copia. Como el paquete expone un solo binario (`ia_dev`), `npx pauta-dev` ejecuta ese binario aunque el nombre difiera. El README lo dice y da también `npx pauta-dev@latest setup`.
2. **`release.yml` con trusted publishing.** Permisos `contents: write` (el GitHub Release) e `id-token: write` (OIDC); `registry-url: https://registry.npmjs.org`; `npm publish --provenance --access public` sin `NODE_AUTH_TOKEN`. Se conservan la comprobación tag = versión, el SBOM y el release. Se descartó un `NPM_TOKEN` guardado como secreto: el estándar lo prohíbe y trusted publishing evita guardarlo.
3. **Test del paquete.** `src/package.test.ts` pasa a exigir el nombre `pauta-dev`, el binario `ia_dev`, la ausencia de `publishConfig` y que `release.yml` pida `id-token: write`, publique con `--provenance` y no mencione `GITHUB_TOKEN` ni un secreto de npm. Así el cambio no se revierte sin que falle un test.
4. **Referencias al repositorio.** Las dos skills y el estándar que mandan a abrir issues `estandar` en `dbiscarr-tech/ia_dev` apuntan a `dbiscarr-tech/pauta-dev`. Hasta que el repositorio nuevo exista, esas instrucciones fallarían; es aceptable porque la publicación es el paso siguiente y lo anota el PR.

## Arquitectura

No toca código del instalador: solo metadatos del paquete, un workflow y un test de empaquetado (`src/package.test.ts`). El dominio de `src/domain/` no cambia.

## Estándares

- Entrega (`standards/delivery.md`, «Publicación de paquetes»): publicación solo desde CI al crear un tag `v*`, en público con trusted publishing (OIDC) y procedencia. Verificación: la versión publicada coincide con el tag, tiene su release con el SBOM y `npm audit signatures` valida la procedencia. La entrada dice «primero en ia_dev (RQ-001)»; se actualiza con «público desde RQ-012».
- Seguridad (`standards/security.md`, «Verificación de seguridad»): la revisión de seguridad del change comprueba que el workflow no guarda ni lee secretos de publicación y que `permissions` es el mínimo.

## Risks / Trade-offs

- **Primera publicación.** npm solo permite configurar un trusted publisher para un paquete que ya existe, así que la primera versión necesita una acción única de Diego (crear el paquete con una publicación manual o un token temporal que se revoca). Es una excepción puntual a «no publicar desde el equipo»; la decide Diego al publicar y no forma parte de este change.
- **Nombre no reservado.** `pauta-dev` está libre hoy; hasta publicarlo, otro puede tomarlo. La publicación debería seguir pronto a este PR.
- **El repositorio actual se archiva.** Lo que vive en sus issues y su tablero (el backlog de `estandar`, los RQ) deja de tener casa; recrearlos en el repositorio nuevo es un paso de la publicación, no de este change.
