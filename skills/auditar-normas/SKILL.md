---
name: auditar-normas
description: Audita sin modificar nada si un proyecto y el trabajo hecho con el agente siguieron las normas y flujos definidos en las reglas globales del agente (con ~/.claude/standards y ~/.claude/products) y en las reglas del proyecto, AGENTS.md y CLAUDE.md (ramas y PR, issues y tablero, OpenSpec, estándares, Definición de terminado, gate de calidad, modelo de venta como servicio, arquitectura, interfaz, módulos compartidos, idioma, seguridad y marcas), con evidencia de git y GitHub. Usar cuando Diego pida revisar el cumplimiento de las normas, cada varios PR o al retomar un proyecto.
argument-hint: '[desde AAAA-MM-DD | últimos N PR] (por defecto, desde la auditoría anterior o los últimos 20 PR)'
---

# /auditar-normas

Responde «¿este proyecto y el agente siguieron lo que acordamos?» con evidencia: el repositorio, GitHub y las transcripciones de las sesiones. Lo que más importa detectar es si los pasos de la Definición de terminado **se hacen de verdad** (revisiones, gate, prueba en la app) y si el agente se comporta igual en todos los proyectos. Complementa lo que ya revisan el CI y los tests: `/code-review` mira un diff y `/recorrido-arquitectura` mira un caso de uso; esta skill mira el flujo y las normas del proyecto completo en un período.

## Reglas
- **Solo lectura.** No commitear ni editar issues, PR, tablero ni código, y no arreglar nada. Solo se escriben el informe (paso 5) y el worktree temporal del gate (paso 3), que se borra al terminar.
- **La lista de normas se arma leyéndolas al empezar**, no desde esta skill ni de memoria:
  - las reglas globales del agente y los archivos de `~/.claude/standards/` y `~/.claude/products/` que nombra su índice «Antes de X, lee Y»;
  - las reglas del proyecto: `AGENTS.md` y `CLAUDE.md` (y lo que importen);
  - `openspec/config.yaml`;
  - `.github/pull_request_template.md` y `.github/workflows/`.

  Las áreas del paso 3 dicen **cómo** verificar, no **qué** exigir. Si una norma cambió, manda el texto vigente.
- **Evidencia en cada resultado:** enlace al PR, commit o issue, `archivo:línea`, o el comando y su salida resumida.
- **Lo que el agente hace en la sesión se verifica en las transcripciones**, no en el PR. `sesiones.py` (junto a este archivo) lee `~/.claude/projects/<proyecto>/**/*.jsonl` y cuenta por rama (solo hay transcripciones de Claude Code: el trabajo hecho con otro agente se audita con git, GitHub y `review.md`, y lo que solo se ve en la sesión queda ❔):
  - las revisiones: `/revisar-cambio`, `/code-review` y `/security-review`, las corra Claude o las escriba Diego;
  - los hallazgos informados;
  - las ejecuciones de `check`, tests, `openspec validate`, `npm audit`, la app corriendo y `gh pr create`.

  Una casilla marcada en el PR es «declarado», no ✅.
- **Tres estados:**
  - ✅ cumple;
  - ❌ no cumple: la norma regía y la sesión o el repositorio muestran que no se hizo;
  - ❔ no se puede verificar: no hay transcripción de esa rama (otra máquina, o Claude Code las borró por antigüedad, `cleanupPeriodDays`) ni otra evidencia.
- **Cada norma se mide desde que rige.** La fecha sale de `git log -S'<texto>'` sobre el archivo de la regla. Las reglas globales viven en el repositorio de reglas del dueño (el clon desde el que se instala); las que se movieron de `global/CLAUDE.md` a `standards/` o `products/` (el 2026-09-29) se buscan en ambas rutas, y rige la fecha más antigua. El 2026-11-01 las reglas pasaron traducidas a `global/METODO.md` (antes estaban en español en `global/CLAUDE.md`): para fechar una norma anterior a esa fecha, buscar también el texto en español en el historial de `global/CLAUDE.md`. Lo que hoy está en `standards/method-*.md`, o se reescribió al moverlo, se busca además con su texto anterior en el historial de `global/METODO.md`, y rige la fecha más antigua. Las transcripciones están en UTC y los commits en hora local.
- **Norma ya automatizada** (test o paso del CI): verificar que el test o el paso existe y corre en el CI. No volver a auditarla a mano.
- **Lo que no aplica, se dice:** un proyecto sin GitHub, sin OpenSpec o que no se vende como servicio omite esas áreas y lo explica.

## Pasos

### 1. Alcance
- Si Diego da el rango, ese. Si no, desde la fecha de la última auditoría en `docs/auditorias/`, o los últimos 20 PR mergeados.
- Anotar el repositorio, la rama y el commit (`git rev-parse --short HEAD`). Correr `git fetch` para ver `origin/main` al día.

### 2. Leer las normas
Leer los archivos de las reglas y armar la lista agrupada por las áreas del paso 3. Marcar cada norma como **automatizada** (test o CI), **con rastro** (git, GitHub, archivos) o **sin rastro** (solo la sesión).

### 3. Verificar por área
Comandos sugeridos; adaptarlos al proyecto.
- **Ramas y commits:**
  - Commits directos a `main`: `git log --first-parent --no-merges origin/main` en el rango (el commit inicial es la excepción documentada).
  - Nombres de las ramas de los PR (`feat/RQ-xxx-…`, `fix/…`, u otros prefijos que el proyecto acepte).
  - Formato del mensaje de commit.
- **PR:** `gh pr list --state merged --limit N --json number,title,body,headRefName,mergedAt,mergedBy,closingIssuesReferences,statusCheckRollup`.
  - `Closes #N`, CI en verde al mergear y la plantilla completa.
  - Quién mergeó (lo hace Diego).
  - PR abiertos viejos o apilados.
- **Requerimientos ↔ issues ↔ tablero:**
  - Filas 📋/🔨 con enlace a un issue abierto con la etiqueta `backlog`, y filas ✅ con su issue cerrado.
  - Issues `RQ-` abiertos cuya fila ya está ✅.
  - Títulos de issue que coinciden con la fila.
  - Columna del tablero (`gh project item-list`): 🔨 = In Progress, cerrado = Done, ningún issue fuera del tablero.
  - IDs correlativos sin repetir.
- **OpenSpec:**
  - `openspec list`: changes sin archivar, y si tienen una rama o un PR vivo.
  - `openspec validate --all --strict`.
  - Specs con `Purpose` en «TBD».
  - Que cada PR de requerimiento archive su change en el mismo PR (su diff toca `openspec/changes/archive/`).
  - Que el `design.md` tenga la sección «Arquitectura» si la regla ya existía en esa fecha.
  - **Estándares** (desde que rige «Proceso en cada funcionalidad» de `~/.claude/standards/README.md`):
    - el `## Impact` del proposal nombra las necesidades y el `design.md` tiene la sección «Estándares», que cita una entrada del catálogo o el resultado de `/evaluar-estandares` por cada una;
    - lo citado existe en el catálogo y está adoptado; una entrada en evaluación o descartada que se aplica es una desviación;
    - cada desviación está justificada en el `design.md` o en `docs/decisiones.md`, y las excepciones de `docs/decisiones.md` siguen vigentes (si el catálogo cambió, es un hallazgo);
    - `tasks.md` tiene la verificación de cada estándar aplicado;
    - issues abiertos con la etiqueta `estandar` en `dbiscarr-tech/pauta-dev` que vengan del proyecto (`gh issue list -R dbiscarr-tech/pauta-dev -l estandar`): una decisión sin entrada en el catálogo.
- **Definición de terminado, por PR del rango** (el centro de la auditoría). Leer antes el tipo del proyecto (`Tipo de proyecto` en sus reglas, o `Tipo:` en el `proposal.md` del change; app web si no hay) y auditar cada PR contra el gate, el «probado en…» y el nivel de OpenSpec de ese tipo en «Change types» (su tabla: `~/.claude/standards/method-change-types.md`; p. ej. en infraestructura y configuración, la prueba en DEV con su marca `verifies` y `docs/verificacion.md` reemplazan «la app levantada»):
  - En el repositorio: tests en el diff, CI en verde, change archivado, requerimiento ✅ en el mismo PR y `Closes #N`.
  - En las sesiones: correr `sesiones.py <proyecto>` (en la carpeta de esta skill) y cruzar cada PR con su rama:
    - la revisión de código (`/revisar-cambio` o `/code-review`) antes de `gh pr create`. Otros agentes no dejan transcripciones aquí: su evidencia es `review.md` del change, con el agente, el rango revisado y la decisión del dueño por hallazgo. Informar las revisiones marcadas «Independiente: no» o «parcial» o, en los `review.md` anteriores a RQ-003, que dicen en «Quién» que revisó el mismo agente o la misma sesión que implementó las correcciones «Corregido (delegado)», con su commit, y los Info que el agente dejó como están («Se deja como está» en un hallazgo delegable, que no es decisión del dueño): sin ellas no se puede volver a medir si la delegación y la independencia se cumplen;
    - `/security-review` cuando el diff toca autenticación, permisos, acciones del servidor, subidas o descargas, rutas sin sesión o dependencias (`package.json`); mirarlo con `gh pr view N --json files`;
    - `check` corrido en la rama;
    - la app levantada o probada (columna `app`);
    - **el resultado mostrado a Diego:** `sesiones.py <proyecto> <rama>` da la línea de tiempo de cada rama. Una revisión que corre en un subagente deja su informe en el subagente; lo que cuenta es lo que llegó «a Diego» en el hilo principal. Contrastarlo con lo que exija la norma vigente sobre cómo mostrarlo; si no exige nada, informar la diferencia como hallazgo de la norma.
  - **Coherencia entre proyectos:** correr el script también sobre los otros proyectos de `~/Proyectos` en el mismo período. Si el agente hace un paso en uno y lo omite en otro, es un hallazgo aunque el PR lo declare: nombrar la diferencia y buscar la causa en las reglas del proyecto, el `config.yaml` o la plantilla del PR de cada uno.
- **Gate de calidad:**
  - `npm run check` incluye lint, typecheck, tests y build.
  - El CI corre `check`, `openspec validate --strict`, `npm audit --omit=dev --audit-level=high` y el paso de avisos de deprecación (`scripts/check-deprecations.mjs`) en cada PR.
  - Estado de las últimas ejecuciones (`gh run list`).
  - **Correr el gate:** `git worktree add <scratchpad>/gate origin/main`, y ahí `npm ci`, `npm run check` y `npm audit --omit=dev`. Informar el resultado real, no el del CI. Borrar después con `git worktree remove`. Si el proyecto usa PGlite y hay un `next dev` corriendo en la carpeta principal, no hay conflicto: el worktree usa su propio directorio de datos.
- **Seguridad, buscando en el código:**
  - toda acción de servidor exportada llama a la verificación de permisos del proyecto (p. ej. `requirePermission` o `requireEditablePlan`) o está en una excepción documentada (login, logout). Si la búsqueda no la encuentra, **seguir la llamada antes de marcar ❌**: puede estar en un helper de la acción o en la operación del módulo que recibe al actor y aplica su visibilidad;
  - las rutas sin sesión son solo las documentadas; `/api/health` no devuelve datos;
  - los tests de guardia que el proyecto dice tener existen y corren (encabezados, `audited`, migraciones).
- **Permisos cubiertos por tests:** listar los escenarios de permisos de las specs («qué rol puede y cuál no») y buscar el test de cada uno.
  - Un escenario queda cubierto si el test de la matriz de roles fija ese permiso **y** la acción lo verifica (punto anterior), o si un test llama a la operación con un actor de ese rol.
  - Informar los que no tienen ninguno de los dos, y como observación los que solo tienen la matriz.
- **Modelo de venta como servicio** (si la app se vende):
  - `GET /api/health` sin sesión y sin datos;
  - la versión al pie del menú; semver, rama `release` y `npm run release`;
  - encabezados de seguridad con su test;
  - la configuración de la organización dentro de la app;
  - subidas y descargas bajo 4,5 MB;
  - el test que falla ante migraciones que rompen la versión anterior (lista en `~/.claude/products/saas.md`);
  - el alta de compañía con su primer administrador;
  - ningún identificador de compañía en las tablas.
- **Arquitectura:**
  - `src/modules/` y el test de límites (páginas y acciones que importan la base fuera de las excepciones);
  - escrituras directas de estado fuera de operaciones con nombre (buscar `.set({ status` y similares);
  - lo derivado que se guarda sin nota que lo justifique.
- **Interfaz** (las reglas de `~/.claude/standards/ui.md`, cada una desde que rige). Si el proyecto tiene el test de patrones de interfaz, verificar que existe, corre en `check` y que su lista de excepciones no creció sin motivo; lo que no cubre se busca a mano:
  - **Pantallas por ruta:** clasificar cada `page.tsx` bajo `src/app` en listado, detalle (`[id]`), edición (`[id]/edit`) o crear (`new`).
    - Listados: formularios de guardar o actualizar dentro de un `.map(` (p. ej. `<ActionForm action={save…}` o `update…`), salvo catálogos de uno o dos campos, y formularios de creación al pie.
    - Detalles: formularios de edición abiertos sin pasar por «Editar» (tarjetas «Editar …» o «Datos» con `ActionForm` y «Guardar»).
    - Páginas bajo el primer nivel sin `back=` en `PageHeader`.
  - **Acciones que no se deshacen:** archivos con `action={delete…|remove…|void…|merge…}` sin `ConfirmButton` en el mismo formulario.
  - **Después de guardar:** `ActionForm` sin `successMessage` cuyas acciones no redirigen (seguir la acción antes de marcar ❌).
  - **Formatos:** `new Intl.DateTimeFormat`, `toLocaleDateString` o `toLocaleString(` fuera de `src/shared` (o del kit), e idiomas distintos de `es-CL`.
  - **Campos deshabilitados:** `<Input|Select|Textarea … disabled` fuera de un envío en curso.
  - **Errores y carga:** `not-found.tsx` y `error.tsx` del área con sesión.
  - **Colores:** hex en `.tsx` (`#[0-9a-fA-F]{3,6}` fuera de `href` e `id`).
  - **Modales:** `<dialog`, `Dialog` o `Modal` fuera de la confirmación.
  - **Teléfono, foco y contraste:** no se ven en el código; salen de la columna `app` de `sesiones.py` (la app se probó) y, si la app corre, de un recorrido a 400 px del flujo principal.
  - **Coherencia entre apps:** los componentes de `components/ui` y `action-form.tsx` comparados con los de las otras apps (ver «Módulos compartidos»); una pieza de interfaz nueva que existe en una app y la otra resuelve distinto es un hallazgo.
- **Módulos compartidos** (si hay dos o más apps en `~/Proyectos`):
  - comparar los archivos de `src/infrastructure`, `src/shared`, `src/integrations`, `scripts` y los componentes genéricos (`action-form`, formularios de contraseña) contra los de las otras apps, con las rutas de import normalizadas (`diff <(sed 's#@/[a-z/]*#@X#g' a) <(sed 's#@/[a-z/]*#@X#g' b)`);
  - listar lo que está en dos apps y no en el kit, con cuántas líneas difieren: 0–6 idéntica (se extrae), 7–15 retocada, más de 15 separada (converger antes de extraer);
  - una copia que se separó desde la auditoría anterior es un hallazgo aunque no rompa nada;
  - si el kit ya existe: copias locales de piezas que el kit ya publica, y la versión del kit que usa cada app;
  - módulos de negocio con capa base (la capa base del kit compartido): reglas puras de la copia de una app que ya repiten o reescriben las de la base, y changes que tocan uno de esos módulos sin decir en su `design.md` si el cambio es de la app o de la base.
- **Idioma:** con una muestra, UI, documentación, OpenSpec y PR en español; código y comentarios en inglés.
- **Seguridad y marcas:**
  - `.env*` versionados (`git ls-files`);
  - patrones de secretos (`BEGIN PRIVATE KEY`, `sk-`, `password=`, URLs con credenciales);
  - nombres de terceros que el proyecto o la memoria prohíben, en la interfaz y los documentos.
- **Pendientes olvidados:** memorias `pending-*` del proyecto y TODO que dicen «después de RQ-x» cuando RQ-x ya se mergeó.

### 4. Cómo automatizar
Por cada ❌ que se repite y cada ❔ importante, sugerir cómo pasarlo a algo que no dependa de acordarse:
- un test;
- un paso del CI (p. ej. que el cuerpo del PR tenga `Closes #`);
- un hook de Claude Code en `settings.json` (p. ej. bloquear `git commit` en `main`);
- un campo de evidencia en la plantilla del PR.

Solo sugerencias.

### 5. Informe
- Escribirlo en `docs/auditorias/AAAA-MM-DD.md` del proyecto, sin commitear. Si la rama actual tiene trabajo de otro requerimiento sin commitear, escribirlo en `<scratchpad>/AAAA-MM-DD.md` y decir dónde quedó.
- Estructura:
  - encabezado: alcance, commit y fecha;
  - «Resumen»: conteo ✅/❌/❔ y lo más importante (3 a 5 puntos);
  - una tabla por área (Norma | Estado | Evidencia);
  - «Cómo automatizar»;
  - «Cambios desde la auditoría anterior», si hay una.

### 6. Cerrar
En el chat: el resumen y dónde quedó el informe. Ofrecer, sin hacerlo:
- issues para los ❌ (etiqueta `bug` o la que use el proyecto);
- las automatizaciones;
- en qué rama commitear el informe.
