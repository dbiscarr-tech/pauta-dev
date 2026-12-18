## 1. Paquete y publicación

- [x] 1.1 Test y `package.json`: `src/package.test.ts` exige nombre `pauta-dev`, binario `ia_dev`, sin `publishConfig` y que `release.yml` pida `id-token: write`, use `--provenance` y no mencione `GITHUB_TOKEN` ni un secreto de npm; `package.json` y `package-lock.json` con el nombre, `repository`, `homepage` y `bugs` del repositorio nuevo.
  - Evidencia: `src/package.test.ts` con dos tests nuevos (nombre, binario, sin `publishConfig`, repositorio, y workflow sin secretos); vistos fallar antes del cambio (`pass 3, fail 2`). `package.json` y `package-lock.json` con `pauta-dev` y los datos del repositorio nuevo. Implementó un subagente Sonnet 5.5; la sesión leyó el diff.
- [x] 1.2 `.github/workflows/release.yml`: registro público de npm, `permissions` mínimas (`contents: write`, `id-token: write`), `npm publish --provenance --access public` sin token; conserva tag = versión, SBOM y release.
  - Evidencia: `.github/workflows/release.yml`: registro público de npm, `permissions` solo `contents: write` e `id-token: write`, `npm publish --provenance --access public` sin token; conserva tag = versión, SBOM y release. La sesión leyó el archivo. Implementó un subagente Sonnet 5.5.

## 2. Documentación y referencias

- [x] 2.1 README, `docs/uso.md`, `docs/dependencias.md`, `docs/00-descubrimiento.md` y `GUIA.md`: la instalación pasa a `npx pauta-dev@latest setup`, sin la sección del token; el README explica que el binario se llama `ia_dev`.
  - Evidencia: README (inglés), `docs/uso.md`, `docs/dependencias.md`, `docs/00-descubrimiento.md` (nota fechada, sin borrar la historia) y `GUIA.md`: instalación con `npx pauta-dev@latest setup`, sin la sección del token; el README explica que el binario es `ia_dev`. La sesión leyó la sección de instalación del README. Implementó un subagente Sonnet 5.5.
- [x] 2.2 `skills/auditar-normas`, `skills/evaluar-estandares` y `standards/README.md`: el repositorio de los issues `estandar` pasa a `dbiscarr-tech/pauta-dev`; `standards/delivery.md` anota «público desde RQ-012». Test de que no queda el nombre viejo del paquete en lo público.
  - Evidencia: `skills/auditar-normas`, `skills/evaluar-estandares` y `standards/README.md` apuntan a `dbiscarr-tech/pauta-dev`; `standards/delivery.md` anota «público en npm desde RQ-012». Test «the public content does not mention the old package name, repository or registry» en `src/content.test.ts`, visto fallar antes de los cambios. Implementó un subagente Sonnet 5.5.

## 3. Cierre

- [x] 3.0 Tests: `npm test` cubre el nombre, el binario, el workflow sin secretos y la ausencia del nombre viejo.
  - Evidencia: `npm test` exit 0 con 190 tests: nombre, binario, workflow sin secretos (`package.test.ts`) y sin el nombre viejo (`content.test.ts`).
- [x] 3.1 Verificación del estándar de entrega: `npm pack --dry-run` lista `LICENSE` y los archivos de `files`; `npm publish --dry-run` no falla por el nombre; `npm audit signatures` se corre al publicar (tarea de la publicación).
  - Evidencia: `npm publish --dry-run`: `pauta-dev@0.3.0`, 66 archivos, 89.7 kB, incluye `LICENSE`; sin errores. `npm audit signatures` se corre al publicar (tarea de la publicación, fuera de este change).
- [x] 3.2 Verificación del estándar de seguridad: la revisión de seguridad comprueba que `release.yml` no guarda ni lee secretos de publicación y que `permissions` es el mínimo. Evidencia: `review.md` (S1 y descartados) y el test de `src/package.test.ts`: `release.yml` sin `GITHUB_TOKEN` para npm, sin `NPM_TOKEN` ni `secrets.`, con `permissions` solo `contents: write` e `id-token: write`.
- [x] 3.3 `npm run check` en verde.
  - Evidencia: `npm run check` exit 0 con 190 tests y `openspec validate --all --strict` en verde (11).
- [x] 3.4 `/revisar-cambio` por un agente o modelo distinto del que implementó, con revisión de seguridad (toca el workflow de publicación y las dependencias del empaquetado); registrar en `review.md`.
- [x] 3.5 Probar el paquete empaquetado: `npm pack` y `setup --perfil base` desde el tarball en un HOME aislado; el change no tiene pantallas.
  - Evidencia: `npm pack` y, desde el tarball descomprimido en un directorio aislado y con HOME temporal: `--version` da 0.3.0, `setup --perfil base --agente claude-code --yes` instala `METODO.md` y `doctor` dice «Everything is up to date». El change no tiene pantallas.
- [x] 3.6 `openspec validate --all --strict` y archivar el change en el mismo PR (las specs nuevas con su `## Purpose` real). Evidencia: `openspec archive` (+4, −1), `Purpose` real en `openspec/specs/package-release/spec.md` y `openspec validate --all --strict` sin errores.
- [x] 3.7 RQ-012 en ✅ en `docs/REQUIREMENTS.md`; PR con `Closes #83` y CI en verde (el merge lo hace Diego). Evidencia: PR #121, job `check` aprobado.
