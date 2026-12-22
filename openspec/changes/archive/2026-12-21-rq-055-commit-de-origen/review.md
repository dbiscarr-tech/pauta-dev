# Revisiones de RQ-055

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** subagente `pauta-revisor` (modelo que respondió: `claude-sonnet-5-5`), 2026-12-21, sobre `main...6f945b6`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), según los `Co-Authored-By` de los commits.
- **Alcance:** propuesta, design, deltas, tasks y el diff completo; ejecutó los tests de `origin`, `claude-drift` y `cli` (61 de 61 en verde); bordes de git y del manifiesto por lectura.
- **Resultado:** 5 hallazgos: 2 Bajos y 1 Info delegables, 1 Info que espera al dueño y 1 Info de riesgo ya declarado. Sin errores Altos ni Medios.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `src/doctor-text.ts:32-36`: el spec y el design dicen que `doctor` informa el origen por sección, pero solo lo imprime con deriva o «unknown». Escenario: sección con origen y clon al día → `doctor` no muestra el origen. | Baja | delegable | Corregido (delegado): con origen y sin deriva imprime «installed from commit X»; caso nuevo en `cli.test.ts`; `check` en verde (309 de 309). |
| C2 · `src/infrastructure/origin.ts:39-43` y `drift.mjs:36-38`: cuentan solo `commit..HEAD`. Escenario: el clon vuelve a una rama anterior (HEAD ancestro del instalado) → 0, sin aviso; ramas divergentes → «N adelante» con los de la otra rama. | Baja | delegable | Corregido (delegado): declarado como límite en `design.md` («Risks»), sin cambiar el comportamiento; `doctor` compara además el contenido. |
| C3 · `design.md` y `hooks.json`: el design ubica la lectura de git en `package.ts` (está en `origin.ts`) y dice 3 s (el código usa 2 s); `hooks.json` reformateó el `args` de `guard.mjs` (ruido). | Info | delegable | Corregido (delegado): design alineado y `hooks.json` con el `args` en una línea como estaba. |
| C4 · `src/domain/plan.ts:211`: con `origen` en el manifiesto, cada commit del clon hace `manifestChanged` en el siguiente `setup` (plan con aprobación que solo reescribe el manifiesto) y `doctor` da código 1 por la misma deriva. Coherente con el spec, pero cada commit exige un `setup` aunque el contenido no cambie. | Info | espera al dueño | Decisión de Diego (2026-12-21): apruebo como se propone. Se deja como está: cada commit del clon pide un `setup` con plan (lo exige la spec y evita aprobar a ciegas). |
| C5 · `systemMessage` en `SessionStart` no está confirmado por la documentación: si no se muestra, el hook es inútil en silencio; el matcher `startup` excluye `resume`, `clear` y `compact`. | Info | espera al dueño | Decisión de Diego (2026-12-21): apruebo como se propone. Se deja `startup` y el riesgo queda declarado en `design.md`; la prueba en una sesión real queda para el primer inicio tras fusionar y correr `setup` (la documentación no confirma `systemMessage`; si no se ve, se pasa a texto plano en otro cambio). En la prueba con el home desechable, el hook imprime `{"systemMessage": …}` con deriva y calla sin ella. |

- **Descartados:** `normalizeManifest` y secciones fuera de la corrida conservan `origen`; sección «común»; worktree, repositorio sin commits, `.git` como archivo, enlaces simbólicos y paquete bajo otro repositorio (`realpathSync` y la cima exigida); `safe.directory`; `GIT_*` filtrado; clon superficial; commit con opciones (`--output=/x`, test); carpeta del hook; salida solo `systemMessage` en español con singular y plural; `doctor` en 0 tras `setup`; ningún test vacuo.
- **Verificación de las correcciones:** `npm run check` en verde (309 de 309).

## 2. Revisión de seguridad

- **Quién:** subagente `pauta-revisor` (modelo que respondió: `claude-opus-5-5`), 2026-12-21, sobre `main...6f945b6`.
- **Independiente:** sí (contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Sonnet 5.5 (`claude-sonnet-5-5`), según los `Co-Authored-By` de los commits.
- **Alcance:** diff completo, `drift.mjs`, `origin.ts`, `hooks.json`, design, spec y «Agentes de código»; pruebas con git 2.56.1 en un repositorio hostil y el hook real en un home desechable.
- **Resultado:** 2 hallazgos (1 Bajo, 1 Info). Todos esperan al dueño.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `drift.mjs:11-15,35-36` y `origin.ts:10-14,40-42`: `SAFE_CONFIG` apaga solo `core.fsmonitor` y `core.hooksPath`; git sigue leyendo el resto de la configuración del repositorio de `ruta`, y `-c safe.directory=*` quita la protección contra repositorios de otro propietario. Escenario (probado con el hook real): manifiesto con `origen.commit` de 40 hex inexistente (la regex `{12,64}` lo acepta) y `ruta` a un repositorio con `extensions.partialClone=origin`, `remote.origin.promisor=true` y `core.sshCommand="touch <marcador>; false"` → `cat-file -e` y `rev-list` hacen un fetch perezoso y se ejecuta `touch` como el usuario en cada `SessionStart`, en silencio. Con lo que `setup` escribe (12 caracteres) no se dispara. Exige poder escribir el manifiesto; el texto declarado («ninguna configuración del clon», «ni acceder a la red») sobrestima el control. Propuesta: `--no-lazy-fetch` entre los argumentos globales de git (existe desde 2.45; en una versión anterior falla y el hook calla), quitar `-c safe.directory=*`, exigir exactamente 12 hexadecimales, `-c core.sshCommand=false -c protocol.allow=never` como defensa extra, y corregir el texto del design, la spec y los comentarios. | Baja | espera al dueño | Decisión de Diego (2026-12-21): apruebo como se propone. Corregido: git corre con `--no-lazy-fetch`, sin `safe.directory=*`, con `core.sshCommand=false` y `protocol.allow=never`, y el commit debe ser exactamente de 12 hexadecimales (en `drift.mjs` y `origin.ts`); tests con un clon parcial hostil (el marcador no se crea con 40 ni con 12 hex) y de que ya no hay `safe.directory`; textos del design, la spec y los comentarios dicen lo que sí se neutraliza y que el resto de la configuración del clon se sigue leyendo; `check` en verde (313 de 313). |
| S2 · spec de `installation-doctor`, `design.md` decisión 7, `drift.mjs:3` y `proposal.md`: dicen que el hook ejecuta solo `git rev-parse` y `git rev-list`; el hook corre `git cat-file -e` y `git rev-list`, y `doctor` las tres. Propuesta: alinear los textos con los comandos reales. | Info | espera al dueño | Decisión de Diego (2026-12-21): apruebo como se propone. Corregido: design, spec, propuesta y cabecera de `drift.mjs` nombran `git cat-file -e` y `git rev-list` (y `rev-parse` en `doctor`). |

- **Descartados:** inyección de opciones por la ruta (va como `cwd`, sin shell); inyección por el commit (regex hexadecimal antes de usarlo); inyección en el mensaje (solo `commit.slice(0,12)` y un número, por `JSON.stringify`); `core.fsmonitor` (no se ejecuta con `rev-parse`, `cat-file` ni `rev-list`); `core.pager`, `diff.external` y alias (no aplican); `.git` como archivo y `include.path` (caen en S1); `GIT_*` filtradas, `HOME` y `XDG` (configuración del propio usuario); denegación de servicio (2 s por comando dentro de 5 s, sin `onFailure: block`, un FIFO falla al instante); enlaces simbólicos y carreras; privacidad (el aviso no muestra rutas); controles existentes intactos (`PreToolUse` de `guard.mjs` con `onFailure: block`, `setup` no toca `settings.json`).
