## Context

El hallazgo M4 propone escribir el commit en la primera línea de la copia (`<!-- pauta-dev d707cbd -->`) y avisar con un hook `SessionStart` o con `doctor`. `doctor` ya detecta contenido «outdated» (compara el hash del manifiesto con lo que el paquete instalaría hoy), pero solo si alguien lo corre. Lo que falta es el dato del origen y un aviso automático barato. El manifiesto (`~/.ia_dev/manifiesto.json`) ya registra por sección la versión, el perfil, la carpeta y el hash de cada archivo.

## Goals / Non-Goals

- Goals: saber de qué commit viene lo instalado; avisar al iniciar sesión cuando el clon avanzó; sin costo por turno ni cambios en `settings.json`.
- Non-Goals: otros agentes (solo Claude Code tiene hooks en el plugin); `git fetch`; actualizar automáticamente (`setup` pide aprobación del plan).

## Decisions

1. **El commit va en el manifiesto, no dentro de `CLAUDE.md`** (desvío de la recomendación literal de la auditoría). Escribirlo en la copia cambiaría el hash de cada archivo con cada commit, `doctor` marcaría «outdated» todo aunque el contenido no cambie, `setup` respaldaría la copia en cada corrida y las reglas cargadas crecerían en bytes con el margen de 32 KiB casi agotado. El manifiesto ya es el registro de lo instalado y no se carga por turno. Alternativa descartada: comentario en la primera línea.
2. **Qué se registra:** `origen: { commit, ruta }` por sección, con `commit` de 12 caracteres (`git rev-parse HEAD`) y `ruta` el clon (`git rev-parse --show-toplevel` desde `PACKAGE_ROOT`). Si el paquete no está en un clon (sin `.git`, o `git` falla), no se registra nada y `setup` no falla. Un árbol con cambios sin commitear se registra igual con el commit de `HEAD` (no se agrega `-dirty`: el hash de cada archivo ya delata lo editado).
3. **Dónde vive la lógica:** la lectura de `git` es infraestructura (`src/infrastructure/origin.ts`); el dominio solo recibe el origen como dato (`src/architecture.test.ts` lo exige). El cálculo de la deriva (cuántos commits, «no comparable») también va en infraestructura porque ejecuta `git rev-list --count <instalado>..HEAD`; el dominio de `doctor` recibe el resultado ya resuelto.
4. **Aviso al iniciar sesión:** hook `SessionStart` en `hooks.json` del plugin de permisos (mismo mecanismo que `guard.mjs`, sin tocar `settings.json`), con `drift.mjs`: lee el manifiesto de `os.homedir()/.ia_dev/manifiesto.json`, elige la sección cuya carpeta es la del plugin (dos niveles sobre `CLAUDE_PLUGIN_ROOT`, resuelta sin variables de entorno de configuración), y corre dos comandos `git` con `execFile`, ruta como argumento, plazo de 2 s por comando. Habla por la salida JSON `{"systemMessage": …}` (se muestra al dueño y no entra al contexto del modelo; la tarea 2.2 lo verifica contra la documentación de hooks y en un home desechable). `timeout` del hook: 5 s; `onFailure` no bloquea.
5. **Silencio por defecto:** todo error, dato faltante o falta de deriva termina en silencio con código 0. Un aviso que a veces se equivoca molesta más que ninguno.
6. **`doctor`:** agrega por sección «Origen: <commit> (<ruta>)» y la línea de deriva; la deriva cuenta como algo que ver (código 1), como un archivo «outdated».
7. **Seguridad:** el hook lee un archivo local y corre `git cat-file -e` y `git rev-list` sobre la ruta del manifiesto (`doctor`, además, `rev-parse`); el manifiesto es un archivo del usuario y se confía en su ruta, pero no en la configuración del clon: git corre con `--no-lazy-fetch` (un clon parcial no trae objetos por red), sin `safe.directory` (no confía en un repositorio de otro propietario) y con `core.fsmonitor`, los hooks, `core.sshCommand` y los protocolos apagados; el commit debe ser exactamente de 12 hexadecimales (lo único que escribe `setup`). Esto neutraliza lo que ejecuta código con un manifiesto manipulado, no toda la configuración del clon, que se sigue leyendo (revisión S1).  una ruta manipulada no ejecuta nada (se pasa como argumento a `git -C`, sin shell) pero un repositorio hostil podría tener configuración de git: se corre con `-c core.fsmonitor=false -c core.hooksPath=/dev/null` y sin `GIT_*` heredados (`GIT_DIR`, `GIT_CONFIG_*`) como defensa en profundidad (`rev-parse` y `rev-list` no ejecutan esos programas hoy). El texto del aviso se arma solo con el commit (hexadecimal validado) y el número.

## Risks / Trade-offs

- La deriva cuenta solo `instalado..HEAD`: si el clon vuelve a una rama anterior o diverge, el aviso dice «N commits adelante» con los de la otra rama, y si `HEAD` es ancestro del instalado dice 0. Se acepta: es un aviso, no una garantía; `doctor` compara además el contenido («outdated»).

- El aviso dice «el clon avanzó», no «las reglas cambiaron»: un commit de tests también lo dispara. Se acepta (una línea, y `doctor` dice si hay archivos «outdated»).
- Si Diego instala desde una rama de trabajo, el commit registrado es el de esa rama y el aviso aparece cuando `main` o la rama avanzan; `setup` desde `main` lo resuelve.
- La documentación de hooks no confirma que `systemMessage` se muestre en `SessionStart` (lo describe como «mensaje de advertencia al usuario»; el stdout en texto plano sí entra al contexto del modelo). Si en una sesión real no se ve, la alternativa es escribir el texto plano: entra al contexto (una línea, solo con deriva). Mientras tanto, si no se muestra, el aviso se pierde en silencio y queda `doctor`.

## Arquitectura

No es una app. Infraestructura (`package.ts`: leer el commit y contar la deriva) → caso de uso (`setup.ts`, `doctor.ts`) → dominio puro (`plan.ts`, `doctor.ts`: formas y clasificación) → texto (`doctor-text.ts`). `drift.mjs` es independiente del instalador (corre dentro de Claude Code, sin compilar), como `guard.mjs`.

## Estándares

- Entrega (`standards/delivery.md`, versionado): criterio propio sobre el origen de lo instalado; no hay entrada para la deriva de copias instaladas.
- Agentes de código (`standards/security.md`): el hook de inicio es una automatización que lee solo datos locales; sin texto de terceros ni red. Verificación: tests del hook y revisión de seguridad.
