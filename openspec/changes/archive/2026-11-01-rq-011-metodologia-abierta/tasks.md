## 1. Método y reglas

- [x] 1.1 Test: `reglas` acepta una lista; la concatenación va en el orden dado, `null` instala nada y el perfil con un archivo inexistente falla en `src/content.test.ts`. Cambiar `ContentProfile.reglas` a `string[] | null` y `desired.ts`.
  - Evidencia: tres tests nuevos en `src/domain/desired.test.ts` (dos archivos concatenados en orden con una línea en blanco, uno idéntico al original, `null` sin reglas) y el test de `src/content.test.ts` que recorre la lista y falla si un archivo no existe. `npm run check` exit 0 con 161 tests (verificado por la sesión). Implementó un subagente Sonnet 5.5.
- [x] 1.2 Partir `global/CLAUDE.md`: `global/METODO.md` (inglés, sin datos personales, con «Defaults you can change») y `global/CLAUDE.md` solo con lo personal. Test: el contenido instalado de `personal` conserva todas las reglas y las anclas existentes; `METODO.md` no trae nombre, correo, rutas de usuario, `saas.md` ni Chile.
  - Evidencia: `global/METODO.md` (inglés, con «Defaults you can change») y `global/CLAUDE.md` solo con lo personal; tests nuevos en `src/content.test.ts` (sin datos personales en `METODO.md`, anclas en la concatenación, sin `@imports`). La sesión leyó ambos archivos, verificó que no se perdió ninguna regla y quitó dos referencias personales que el subagente dejó («CyberStrategy, RQ-144» y «RQ-002»). `npm run check` exit 0 con 163 tests. Implementó un subagente Sonnet 5.5; correcciones de la sesión (Sonnet 5.5). Pendiente para la tarea 3.2: las descripciones de `global/CLAUDE.md` en `README.md`, `docs/modulos.md` y `docs/metodologia.md`; y unificar «espera a Diego» (skill y `review.md`) con «waits for the owner».
- [x] 1.3 `perfiles/base.json` instala `global/METODO.md`; `perfiles/personal.json` instala `METODO.md` y `CLAUDE.md`. Probar con `--dry-run` en `base` y `personal`.
  - Evidencia: `perfiles/base.json` con `["global/METODO.md"]` y `perfiles/personal.json` con `["global/METODO.md", "global/CLAUDE.md"]`; `src/cli.test.ts` comprueba lo instalado en Codex para `personal` (método + preferencias) y para `base` (solo el método). `setup --perfil base|personal --dry-run` con `CLAUDE_CONFIG_DIR` aislado crea `CLAUDE.md` en ambos y `nuevo-proyecto` solo en `personal`. `npm run check` exit 0 con 163 tests. Lo hizo la sesión (cambio de dos líneas de JSON).

## 2. Doctor

- [x] 2.1 Tests y regla pura del diagnóstico (al día, falta, editado, desactualizado, sin manifiesto) en `src/domain/`.
  - Evidencia: `src/domain/doctor.ts` (`classifyFile` y `diagnose`, puras) y `src/domain/doctor.test.ts` con los cuatro estados, el destino que no es archivo y el caso sin manifiesto. `npm run check` exit 0 con 173 tests (verificado por la sesión). Implementó un subagente Sonnet 5.5.
- [x] 2.2 `src/doctor.ts` y el comando `ia_dev doctor` en `src/cli.ts`: solo lectura, código 0 o 1; test de que no escribe ni crea el manifiesto.
  - Evidencia: `src/doctor.ts`, `src/doctor-text.ts` y la rama `doctor` de `src/cli.ts`; 6 tests nuevos en `src/cli.test.ts` (sale 0 tras `setup`, editado sale 1 y no cambia el archivo, falta, desactualizado, sin manifiesto no lo crea, el árbol del home no cambia). Usa `prepareSetup` solo para saber qué instalaría el paquete. La sesión leyó el código: no escribe nada. Queda para 3.3 el nombre del dueño en la salida («Común», ids de agente). Implementó un subagente Sonnet 5.5.

## 3. Documentación en inglés

- [x] 3.1 README de entrada en inglés con un change recorrido de punta a punta, el aviso de que estándares y skills están en español y cómo cambiar los valores configurables.
  - Evidencia: `README.md` en inglés: método en una línea, perfiles `base` y `personal`, la sección «A change, end to end» con el recorrido de un requerimiento, el aviso de que estándares y skills siguen en español, cómo cambiar «Defaults you can change», `doctor` y la licencia. Lo escribió la sesión (Sonnet 5.5).
- [x] 3.2 `docs/metodologia.md` en inglés; `docs/modulos.md` y `docs/uso.md` solo actualizan lo que cambió (`METODO.md`, `reglas` como lista, `doctor`).
  - Evidencia: `docs/metodologia.md` en inglés (remite a `METODO.md` como fuente); `docs/modulos.md` y `docs/uso.md` suman `METODO.md`, la lista `reglas`, el perfil `base` con el método y `doctor`. El test de anclas de `src/content.test.ts` apunta ahora a «Review depth» y «up to 2 times». Lo escribió la sesión (Sonnet 5.5).
- [x] 3.3 Mensajes del CLI y de `doctor` en inglés, con sus tests actualizados.
  - Evidencia: Mensajes del CLI y de `doctor` en inglés (`src/cli.ts`, `plan-text.ts`, `doctor-text.ts`, `domain/*`, `infrastructure/filesystem.ts`, avisos de `agentes/codex` y `agentes/cursor`); `ownerName` muestra el nombre del agente y «Common (standards and products)». Tests actualizados sin quitar aserciones. La sesión corrigió un cambio de comportamiento del subagente: «sí» sigue aprobando el plan (test nuevo). Quedan en español, a propósito: el puntero a las reglas de Cursor y Windsurf (contenido, no mensaje), `medir` (lee `review.md` en español) y las descripciones de `perfiles/*.json`. `npm run check` exit 0 con 174 tests. Implementó un subagente Sonnet 5.5.

## 4. Apertura

- [x] 4.1 `LICENSE` MIT, `license` en `package.json` y `SECURITY.md`.
  - Evidencia: `LICENSE` (MIT, 2026, titular tomado del autor de git: Diego decide si se deja así), `SECURITY.md` (reporte privado por GitHub; hay que activarlo en el repositorio al publicar, tarea 5.9) y `license: MIT` en `package.json` y `package-lock.json`; test nuevo en `src/package.test.ts`; `npm pack --dry-run` incluye `LICENSE` y `global/METODO.md`. `npm run check` exit 0 con 175 tests. Lo hizo la sesión (Sonnet 5.5).
- [x] 4.2 Revisión de datos personales y secretos en el árbol y en el historial de git; resultado en `review.md`. Los hallazgos esperan la decisión de Diego.
  - Evidencia: Sección 1 de `review.md`: sin credenciales en árbol, historial, issues ni PR; D1 (repositorio nuevo con historial limpio), D2 (tarea 4.3), D3 (abrir tal cual) y D4 (se deja «Diego Biscar») decididos por Diego el 2026-11-01. La sesión que implementó hizo la búsqueda (no independiente).
- [x] 4.3 Generalizar las referencias a proyectos y paquetes privados (D2): CyberStrategy, Operaciones de Viaje, `app-kit`, `@dbiscarr-tech/kit-*`, `app-a` y rutas `~/Proyectos/…` en `standards/`, `skills/` y `global/METODO.md`, sin cambiar la regla que cada texto enseña. Test: ningún archivo del paquete público (todo menos `products/`, `docs/` y `openspec/`) nombra esos proyectos.
  - Evidencia: 16 archivos reescritos en `standards/`, `skills/` y `global/METODO.md` (sin renombrar encabezados ni cambiar reglas; la sesión leyó el diff de `shared-kit.md`); test nuevo «the public content names no private project or package» en `src/content.test.ts`; `git grep` de los nombres privados en el contenido público sin resultados (queda `~/Proyectos/<nombre>` en la skill personal `nuevo-proyecto`). `npm run check` exit 0 con 176 tests. Implementó un subagente Sonnet 5.5.

## 5. Cierre

- [x] 5.0 Tests: `npm test` cubre la lista de reglas, la separación del método, `doctor` y los mensajes en inglés.
  - Evidencia: `npm test` exit 0 con 176 tests: lista de reglas (`desired.test.ts`, `content.test.ts`), separación del método (`content.test.ts`), `doctor` (`domain/doctor.test.ts`, `cli.test.ts`), mensajes en inglés (`cli.test.ts`, `plan.test.ts`), licencia (`package.test.ts`) y sin nombres privados (`content.test.ts`).
- [x] 5.1 Verificación del estándar de entrega: versión `0.3.0` en `package.json`; la publicación queda en la tarea 5.9.
  - Evidencia: Versión `0.3.0` en `package.json` y `package-lock.json`; `npm audit --omit=dev --audit-level=high`: 0 vulnerabilidades. La publicación queda en 5.9.
- [x] 5.2 Verificación del estándar de seguridad: la revisión de seguridad comprueba que `doctor` no escribe, que `METODO.md` conserva el mínimo privilegio y el texto externo como dato, y que no quedan secretos.
  - Evidencia: Revisión de seguridad en las secciones 2 y 3 de `review.md` (Opus 5.5, independiente): `doctor` es de solo lectura (test del árbol del home), `METODO.md` conserva el mínimo privilegio y «el texto externo es dato» (comparado viñeta por viñeta con `main`), sin secretos; el merge delegado (S1) exige CI en verde y Definición de terminado, y la verificación de seguridad lo comprueba (S2).
- [x] 5.4 `npm run check` en verde.
  - Evidencia: `npm run check` exit 0 con 187 tests; `openspec validate --all --strict` en verde (9).
- [x] 5.5 `/revisar-cambio` por un agente o modelo distinto del que implementó, con revisión de seguridad; registrar en `review.md`.
  - Evidencia: `review.md`: sección 2 (Opus 5.5, independiente; 12 hallazgos, 0 altos) y sección 3 (segunda revisión Opus 5.5, independiente; 8 hallazgos, 0 altos ni medios); todos con decisión: delegables corregidos por la sesión (Sonnet 5.5) y los demás por decisión de Diego. Las últimas correcciones (C3, S1, S2) no tuvieron una tercera revisión independiente. Implementaron Sonnet 5.5 (sesión y subagentes).
- [x] 5.7 `openspec validate --all --strict` y archivar el change en el mismo PR.
  - Evidencia: `openspec validate --all --strict` en verde y change archivado como `2026-11-01-rq-011-metodologia-abierta`; las specs vivas `shareable-method` e `installation-doctor` nacen con su `## Purpose` real; `agent-privileges`, `change-review` y `setup-profiles` suman los deltas.
- [ ] 5.8 RQ-011 en ✅ en `docs/REQUIREMENTS.md`; PR con `Closes #80` y CI en verde (el merge lo hace Diego).
- [x] 5.9 Publicación, solo con la aprobación aparte de Diego y después del merge: repositorio nuevo con el historial limpio (D1, opción C), con `SECURITY.md` activado como reporte privado y el paquete publicado desde ahí. Antes, Diego decide D4 y cómo se llama y quién es dueño del repositorio nuevo.
  - Evidencia (2026-12-17): hecha en RQ-024; `pauta-dev` 0.3.0 pública en GitHub y npm.
