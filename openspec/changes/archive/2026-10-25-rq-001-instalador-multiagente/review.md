# Revisiones de RQ-001

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code con `/revisar-cambio` (modelo `claude-opus-5-5`), 2026-10-25, sobre `eb087ac...b80fdf6`. El rango son los commits de RQ-001 encima de `fix/estructura-proyecto`. Es el **mismo agente y la misma sesión que implementó**, no un revisor independiente.
- **Implementó:** Claude Code (modelo `claude-opus-5-5`), según los `Co-Authored-By: Claude Opus 5.5` de los commits del rango.
- **Alcance:**
  - código: `src/domain/*` (plan, archivos deseados, rutas, reescritura), `src/infrastructure/*` (inspección, aplicación, respaldos, manifiesto, carga del paquete), `src/setup.ts`, `src/cli.ts` y `src/plan-text.ts`;
  - datos y configuración: `agentes/*/agente.json`, `perfiles/*.json`, `package.json`, `tsconfig*.json`, `eslint.config.mjs` y los workflows `ci.yml` y `release.yml`;
  - contraste con el proposal, el design y los deltas de `agent-setup` y `setup-profiles`;
  - hipótesis probadas en un `HOME` aislado del scratchpad, con el tarball de `npm pack` instalado con `npm install -g --prefix`.
- **Resultado:** 6 hallazgos (1 media, 4 bajas y 1 informativo).

| Hallazgo | Severidad | Decisión (Diego) |
|---|---|---|
| C1 · `src/infrastructure/filesystem.ts:50-55` y `src/domain/plan.ts:96-99`: cualquier carpeta superior que sea un enlace ajeno a ia_dev bloquea el agente entero, aunque sea el usuario quien guarda su configuración en un repo de dotfiles. La spec solo pide bloquear cuando el **destino** es un enlace ajeno. Escenario (probado): `~/.config` → `~/dotfiles/config`, `setup --agente opencode` → «BLOQUEADO: no se escribe nada en este agente». Lo mismo con `~/.claude` enlazado: se bloquean Claude Code y los estándares de todos | Media | Corregido: solo cuenta una carpeta superior enlazada a un clon de ia_dev (`inspect` no reporta las demás) y el plan ya no bloquea por eso; se escribe a través del enlace del usuario. Tests: «writes through a folder the user linked elsewhere» y `inspect` con `~/config` → dotfiles |
| C2 · `src/cli.ts:111` (`if (values["dry-run"] \|\| !hasChanges(...)) return 0`): si el plan no escribe nada, no se llega a `applyPlan` y el manifiesto no se reescribe. Escenario (probado): instalar 0.1.0 y después una 0.1.2 con los mismos archivos deja la sección de Codex en `version: 0.1.0`. Además, un archivo en «conservar» sigue en el manifiesto y su aviso se repite en cada corrida | Baja | Corregido: `planSetup` dice si cambia el manifiesto (`manifestChanged`, comparado sin depender del orden de las claves) y `hasChanges` lo cuenta; el plan avisa «solo se actualiza el registro» y pide aprobación como cualquier escritura. Tests en `plan.test.ts` y «a new version with the same files asks to record it» |
| C3 · `src/infrastructure/filesystem.ts:63-66`: un `~/.ia_dev/manifiesto.json` mal formado lanza la excepción de `JSON.parse` sin capturar. Escenario (probado): con `{roto` en el manifiesto, `setup --dry-run` muestra una traza de Node en vez de decir qué archivo arreglar o borrar | Baja | Corregido: `readManifest` lanza un `UserError` que dice qué archivo arreglar o borrar y qué pasa si se borra; `main` lo muestra sin traza y termina con 1. Tests en `filesystem.test.ts` y `cli.test.ts` |
| C4 · `src/domain/desired.ts:98` y `agentes/{windsurf,cursor}/agente.json`: el puntero cita la ruta con `~` («~/.codeium/windsurf/ia_dev/AGENTS.md»). Si la herramienta con que el agente lee archivos no expande `~`, no encuentra las reglas. Escenario: Cascade intenta leer el puntero tal cual → archivo no encontrado. **Plausible**: no se pudo probar sin Windsurf ni Cursor; con la ruta absoluta se evitaría | Baja | Corregido: el puntero cita la ruta absoluta (`src/domain/desired.ts`). Tests de Windsurf y Cursor actualizados |
| C5 · `src/cli.ts:111-127`: un agente bloqueado no cambia el código de salida. Escenario: `setup --agente opencode --yes` con C1 instala los estándares comunes, no instala opencode y termina con código 0. Un script lo da por bueno. «Listo en …» omite el agente, pero nada dice que falló | Baja | Corregido: si algún agente quedó bloqueado, el comando termina con 1 (también cuando no hay nada más que escribir) y el resultado dice «No se instaló en …: quedó bloqueado». Test «a blocked agent makes --yes exit 1» |
| C6 · `src/plan-text.ts:41` y `src/domain/plan.ts:98,120`: los motivos de bloqueo muestran rutas absolutas, mientras el resto del plan usa `~`. Escenario: en H2 la línea de bloqueo ocupa más de 200 caracteres. Es cosmético | Info | Corregido: los motivos de bloqueo muestran las rutas con `~` (`displayText` en `src/plan-text.ts`). Test «paths inside a blocking reason are shown with ~» |

- **Verificación de las correcciones:** Diego pidió corregir los 7 hallazgos (2026-10-25). Antes, la rama se reordenó sobre `main` (con #45, #48 y #50). Después, `npm run check` en verde con 81 tests.
- **Descartados:**
  - **Binario instalado:** el tarball de `npm pack`, instalado con `npm install -g`, ejecuta `ia_dev --version` (0.1.0). La comparación de `import.meta.url` con `realpathSync(process.argv[1])` funciona también a través del enlace de `bin`.
  - **Conflictos entre el plan y la escritura:** cada destino se vuelve a inspeccionar antes de escribirlo. Un conflicto no se escribe y sale del manifiesto (test). Bajo un enlace recién quitado se omite la comparación, porque el destino ya no puede coincidir; se crea tal como lo mostró el plan.
  - **Corte a mitad de camino:** no se escribe el manifiesto. En la corrida siguiente lo ya escrito queda «igual» y lo pendiente se completa; los respaldos ya hechos quedan.
  - **Borrados:** solo se quita un archivo cuyo hash coincide con el manifiesto y que no registra otra sección. `pruneEmptyParents` usa `rmdir`, que no borra una carpeta con contenido, y no sube más allá del `HOME` (test).
  - **Respaldos:** son byte a byte (BOM y bytes inválidos, test) y se crean con `COPYFILE_EXCL`, así que nunca pisan un respaldo anterior. Si dos corridas caen en el mismo segundo, la segunda se detiene con error, sin perder datos.
  - **Archivos compartidos:** misma ruta y mismo contenido se instalan una vez; misma ruta con distinto contenido es un error (test).
  - **Permiso de ejecución:** se conserva para los scripts de las skills (`sesiones.py`, test), y no se agrega donde no corresponde.
  - **Capas:** el dominio no importa disco, preguntas ni CLI (`src/architecture.test.ts`).

## 2. Revisión de seguridad

- **Quién:** Claude Code con `/revisar-cambio` (modelo `claude-opus-5-5`), 2026-10-25, sobre `eb087ac...b80fdf6`; mismo agente que implementó.
- **Implementó:** Claude Code (modelo `claude-opus-5-5`).
- **Alcance:**
  - escritura en la configuración del usuario: enlaces, reemplazos, borrados y permisos de archivo;
  - origen de las rutas: variables de entorno y datos del paquete;
  - credenciales del paquete privado;
  - dependencias nuevas y el workflow de publicación.
- **Resultado:** 1 hallazgo (baja).

| Hallazgo | Severidad | Decisión (Diego) |
|---|---|---|
| S1 · `README.md`, «Instalar o actualizar»: indica guardar el token de GitHub Packages en texto plano en `~/.npmrc` (`npm config set //npm.pkg.github.com/:_authToken <token>`). Va contra «Nunca guardar credenciales ni contraseñas en archivos» de `~/.claude/CLAUDE.md`. Escenario: un respaldo del `HOME` o un dotfiles sincronizado se lleva el token. Alternativa: dejar en `~/.npmrc` la referencia `${NODE_AUTH_TOKEN}` y correr `NODE_AUTH_TOKEN=$(gh auth token) npx …`, con `gh auth refresh -s read:packages` una vez | Baja | Corregido: el `README.md` deja en `~/.npmrc` solo `${NODE_AUTH_TOKEN}` y el token llega por la variable (`gh auth token`, o un token clásico con solo `read:packages` desde el gestor de contraseñas); spec «Instalación del paquete privado» y design al día. Verificado con un `.npmrc` temporal: npm guarda la referencia literal y la trata como credencial |

- **Descartados:**
  - **Enlaces:** nunca se escribe a través de un enlace ajeno. El destino que lo es queda bloqueado, y `rename` reemplaza el enlace sin seguirlo. Un enlace «de ia_dev» mal reconocido (otra carpeta con `global/CLAUDE.md` y `skills/`) solo se reemplaza por una copia: su destino no se toca.
  - **Recorrido de rutas:** las rutas salen de `agente.json` y de los perfiles del propio paquete, que valida `content.test.ts`, y de variables de entorno del mismo usuario. No hay entrada de terceros.
  - **Manifiesto manipulado:** con rutas arbitrarias podría pedir quitar archivos, pero solo si su hash coincide. Además, escribir en `~/.ia_dev` ya exige ser el mismo usuario: no hay escalamiento.
  - **Modo de los archivos reemplazados:** quedan con 0644 aunque el original fuera 0600. El contenido nuevo es el de ia_dev, que no es secreto, y el respaldo conserva el modo original.
  - **Dependencias nuevas:** son solo de desarrollo (`typescript`, `eslint`, `typescript-eslint`, `@types/node`), maduras y justificadas en el design. `npm audit --omit=dev --audit-level=high` da 0 vulnerabilidades y no hay dependencias de ejecución.
  - **Credenciales en `release.yml`:** el token tiene `contents: write` y `packages: write` en todo el job, y `actions/checkout` lo deja en `.git/config`. Un script de instalación de una dependencia de desarrollo comprometida podría usarlo. Es endurecimiento sin una vulnerabilidad concreta en el diff, así que no se reporta como hallazgo. Si se quiere: `persist-credentials: false` y `npm ci --ignore-scripts`.
  - **Credenciales del instalador:** no pide ni guarda tokens; el acceso al paquete depende solo de npm (spec «Ninguna credencial»).
