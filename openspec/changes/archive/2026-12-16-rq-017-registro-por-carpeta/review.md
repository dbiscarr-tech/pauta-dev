# Revisiones de RQ-017

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente revisor (modelo `claude-opus-5-5`), 2026-12-16, sobre `main...5fbc725`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** subagentes `claude-haiku-5-5` en modo orquestador, según la evidencia de cada tarea de `tasks.md`; la sesión coordinadora es `claude-sonnet-5-5` (corrigió un mensaje en 1.1 y verificó 3.1 y 3.2).
- **Alcance:** `src/domain/{installations,plan,doctor}.ts`, `src/setup.ts`, `src/doctor.ts`, `src/infrastructure/filesystem.ts`, `src/{plan,doctor}-text.ts`, sus tests y `README.md`, contra `proposal.md`, `design.md` y los deltas de `agent-setup` e `installation-doctor`. Se reprodujeron con `main()` y un `home` temporal (scripts en el scratchpad, también contra una copia de `main`): dos carpetas, manifiesto anterior, `~/.agents/skills` compartido entre dos `CODEX_HOME`, carpeta con barra final, cambio a perfil `base`, manifiesto con `..`. `npm test`: 225 en verde.
- **Resultado:** 2 hallazgos (0 altos, 0 medios, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `src/domain/agent-dir.ts:27-28` y `src/domain/installations.ts:23` La carpeta no se normaliza (barra final, ruta relativa) y la clave de la instalación compara el texto. Escenario: instalación en `~/.claude` y luego `CLAUDE_CONFIG_DIR=~/.claude/ setup --agente claude-code --yes` → el manifiesto queda con `claude-code`, `comun`, `claude-code@<home>/.claude/` y `comun@<home>/.claude/` para la misma carpeta física, y `doctor` la lista dos veces. Como `keptByOthers` compara texto, una skill que una versión futura deje de traer queda registrada en la sección duplicada: `setup` sin barra no la quita del todo y `doctor` de esa sección la informa `removed` (código 1) hasta editar el manifiesto. Con una ruta relativa, `directorio` queda relativo y `doctor` la da por borrada según el directorio desde donde se corra. No se pierde nada (en `main` este mismo caso planeaba quitar `~/.claude/CLAUDE.md`; la rama lo evita). Corrección propuesta: `path.resolve` de la carpeta en `resolveAgentDir` (y al normalizar `directorio`), con un test de barra final. | Baja | delegable | Corregido (delegado): `resolve` en `resolveAgentDir`, commit aa31419 |
| C2 · `src/domain/plan.ts:221-226` frente al escenario «Archivo compartido entre carpetas» del delta de `agent-setup`. El aviso solo sale cuando la escritura cambia el hash que registra la otra sección. Escenario: Codex instalado con `CODEX_HOME=~/.codex`, luego `setup --agente codex --dry-run` con `CODEX_HOME=~/.codex-cliente` y la misma versión → las skills de `~/.agents/skills` salen «sin cambios» y el plan no avisa que se comparten, aunque el escenario dice «el plan avisa qué archivos comparte». El texto del requisito («un archivo que va a escribir») y el README («warns you when that changes a file») sí cuadran con el código; el test de `cli.test.ts` fuerza un hash anterior para obtener el aviso. Hay que elegir: avisar también de lo compartido sin cambios, o ajustar el escenario a «cuando lo cambia». | Baja | espera al dueño | Corregido: se ajusta la spec, avisa solo cuando el archivo compartido cambia (decisión de Diego, 2026-12-16) |

VerificaciÃ³n de lo corregido: `npm run check` en verde (230 tests; 231 tras corregir S1).

- **Descartados:**
  - Dos carpetas de Claude Code: la segunda no cambia ni quita nada de `~/.claude` y el manifiesto registra las cuatro secciones (comprobado byte a byte).
  - Deducción de la carpeta de un manifiesto anterior: los dos perfiles traen reglas, así que siempre hay un archivo de reglas; `skills/nuevo-proyecto/plantillas/CLAUDE.md` también termina en `/CLAUDE.md`, pero gana la ruta más corta. Cursor y Windsurf deducen por `/ia_dev/AGENTS.md`. Sin archivo de reglas, cae en la carpeta por defecto, como dice el design.
  - Manifiesto anterior con una sola sección `comun` de otra carpeta: las secciones de agente heredan esa raíz y `doctor` informa `outdated` hasta el próximo `setup`. Ese estado solo existe porque `main` ya había quitado la raíz anterior; es el riesgo que anota el design.
  - `~/.agents/skills` entre dos `CODEX_HOME`: `keptByOthers` impide quitarla mientras la otra sección la lista, los hashes de la otra sección se actualizan y `doctor` no informa nada editado en ninguna de las dos.
  - Agentes instalados en corridas con distinta raíz común: cada raíz tiene su sección `comun@…` y ninguna corrida quita la de otra.
  - Carpeta dada por un enlace a otra ya instalada: quedan dos secciones, y lo único que puede borrarse es lo que el paquete ya no trae, siempre con copia.
  - Respaldos: la copia precede a la escritura y al borrado, un fallo detiene la operación sin tocar el original, carpeta `0700`, sufijo `-2`, sin carpeta cuando no hay nada que copiar; un conflicto solo cambia las secciones de la corrida y devuelve el hash anterior a las demás.
  - `doctor` usa las carpetas registradas con `env` vacío y no escribe; la carpeta borrada se informa con la clave tal como está en el archivo.
  - README: describe bien respaldos, varias carpetas, restauración, secretos y la vuelta a una versión anterior (su `doctor` falla con claves `@`; su `setup` no quita lo de esas secciones).
  - Ya ocurría en `main`, fuera de alcance: `setup --agente codex --perfil base` con la raíz común por defecto quita `~/.claude/products/saas.md` aunque Claude Code esté instalado con `personal` en esa carpeta (con copia ahora). Vale un requerimiento aparte si se quiere evitar.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente revisor (modelo `claude-opus-5-5`), 2026-12-16, sobre `main...5fbc725`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** subagentes `claude-haiku-5-5` (ver `tasks.md`); sesión coordinadora `claude-sonnet-5-5`.
- **Alcance:** el instalador escribe reglas, skills y permisos de agentes. Se revisó qué puede hacer escribir o borrar un manifiesto manipulado o dañado comparado con `main`, los permisos de la carpeta de respaldos y la exposición de secretos copiados.
- **Resultado:** 1 hallazgo (informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `src/infrastructure/filesystem.ts:147-149` `backupPathFor` no confina la copia a la carpeta de la corrida. Escenario: un manifiesto editado añade a la sección `codex` la ruta `<home>/../<nombre-del-home>/x/f` con el hash de `<home>/x/f` → `setup` borra el archivo (igual que en `main`, que no copiaba) y escribe la copia en `~/.ia_dev/respaldos/<nombre-del-home>/x/f`, fuera de la carpeta con fecha; con más `..` puede quedar fuera de `~/.ia_dev`. La creación es exclusiva (`COPYFILE_EXCL`), no sobrescribe, y quien edita el manifiesto ya tiene los permisos del usuario, por eso es informativo. Corrección propuesta: resolver `dest` y, si la copia no queda bajo `runDir`, guardarla en `raiz/` con la ruta resuelta. | Info | espera al dueño | Corregido: la copia se guarda dentro de la carpeta de la corrida, commit 5472096 (decisión de Diego, 2026-12-16) |

- **Descartados:** un manifiesto manipulado no gana nada nuevo para borrar: en `main` ya se borraba cualquier archivo listado con el hash que coincide, y ahora queda copia. `directorio` y `comun` del manifiesto solo se usan para leer (en `doctor`) y para textos y claves; no deciden qué se escribe en `setup`. La carpeta de respaldos y sus subcarpetas quedan `0700` y la copia mantiene los permisos del original (los secretos de `opencode.jsonc` no quedan más expuestos que el original). No hay dependencias nuevas ni cambios en permisos de agentes, push o merge.
