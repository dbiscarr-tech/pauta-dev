# Guía: proyectos nuevos con Claude Code y OpenSpec

## 1. Dónde vive cada configuración

| Dónde | Qué va | Alcance |
| --- | --- | --- |
| **En el proyecto** (se guarda en su git) | `AGENTS.md` (reglas del proyecto, para todos los agentes), `CLAUDE.md` (que la importa), `.claude/` y `.agents/skills/` (p. ej. lo de OpenSpec), `openspec/` (su configuración, specs y changes) | Solo ese proyecto |
| **En `~/.claude/`** (lo instala esta carpeta) | `CLAUDE.md` con el método y mis preferencias, `standards/` y `products/` (las reglas que el global indexa), skills personales (`/nuevo-proyecto`, `/recorrido-arquitectura`, `/evaluar-estandares`, `/analizar-ux`, `/disenar-interfaz`, `/auditar-normas`, `/documentar-entrega`, `/revisar-cambio`), definiciones de subagentes (`agents/pauta-revisor` y `agents/pauta-implementador`), comandos personales (`/document-feature`), permisos (plugin `pauta-dev-permisos`: pide confirmación para `git push` (salvo un `git push origin feat/…` o `fix/…` escrito solo, sin encadenar nada), los `gh` que escriben y `kill`, y niega `git push --force` y `rm -rf`, también en el modo de permisos `auto`; se apaga con `claude plugin disable pauta-dev-permisos@skills-dir`) | Todos los proyectos |
| **Memoria de Claude** | `~/.claude/projects/<ruta-del-proyecto>/memory/` | Solo la carpeta donde se escribió; **no pasa a otros proyectos** |

Reglas prácticas:
- **Lo que vale para todo** va en `global/METODO.md` (el método: principios, flujo de ramas y PR, seguridad) o en `global/CLAUDE.md` (lo personal: idioma, marcas), en esta carpeta. No depende de la memoria de un proyecto.
- **Lo que vale para todo pero solo al hacer algo concreto** (arquitectura, estándares por área, interfaz, integraciones, dependencias, módulos compartidos) va en `standards/`, cuyo `README.md` explica el catálogo, y el modelo de venta como servicio en `products/saas.md`. El global solo los indexa («Antes de X, lee Y»), así no se cargan en cada sesión.
- **Lo propio de un proyecto** (su stack, sus comandos, su arquitectura, sus restricciones) va en el `AGENTS.md` de ese proyecto; en `CLAUDE.md`, solo lo propio de Claude Code.
- **Si las reglas de un proyecto dicen algo distinto** que el global, manda el del proyecto.

## 2. Empezar una idea nueva

1. Abre Claude Code en cualquier proyecto y escribe:
   ```
   /nuevo-proyecto mi-idea "Qué es la app y para quién, en una frase"
   ```
   La skill:
   - crea `~/Proyectos/mi-idea` con git
   - instala OpenSpec con la configuración en español (`openspec init --tools claude,codex --language es`, y reemplaza su `config.yaml`)
   - crea `AGENTS.md`, el `CLAUDE.md` que la importa, `README.md`, `docs/REQUIREMENTS.md`, `docs/00-descubrimiento.md` y `.gitignore`
   - hace el commit inicial

   Si la carpeta ya existe, la completa sin pisar lo que haya.
2. Abre la carpeta nueva en **su propia ventana** de VS Code (Archivo → Abrir carpeta). Cada ventana es una sesión de Claude con su propio contexto y su propia memoria. No mezcles dos proyectos en una ventana.
3. En esa sesión, completa el descubrimiento: para quién es (un usuario concreto), qué duele, qué no es, cómo se ve terminado, el mayor riesgo y su prueba mínima, qué se reutiliza y qué decisiones hay que tomar. El primer change espera a que lo apruebes.
4. Cuando decidas publicarlo, pídele a Claude que cree el repositorio en GitHub. No lo hace solo, porque es visible hacia afuera. Junto con el repositorio crea la etiqueta `backlog`, el tablero, un issue por requerimiento pendiente y la plantilla de PR.
5. Cuando haya código, completa en el `AGENTS.md` del proyecto los comandos, la arquitectura y el stack, y agrega el gate de calidad: script `check` en `package.json` y `plantillas/ci.yml` en `.github/workflows/ci.yml`. El `config.yaml` de OpenSpec también lleva el stack en su `context`.

### A mano, sin la skill

```bash
mkdir ~/Proyectos/mi-idea && cd ~/Proyectos/mi-idea && git init -b main
openspec init --tools claude,codex --language es
cp ~/Proyectos/pauta-dev/skills/nuevo-proyecto/plantillas/config.yaml openspec/config.yaml
# y completar {{NOMBRE}}, {{DESCRIPCION}}, {{STACK}} en config.yaml; copiar AGENTS.md, CLAUDE.md y los docs desde plantillas/
```

### Pasar un proyecto a `AGENTS.md`

Un proyecto con solo `CLAUDE.md` sigue funcionando con Claude Code. Para que otro agente lea sus reglas, en una rama y con su PR:

1. Mueve el contenido de `CLAUDE.md` a `AGENTS.md`. Si ya había un `AGENTS.md` (p. ej. el que escribe Next.js), agrégalo al final, sin tocar lo que hay, y quita la línea `@AGENTS.md` que traigas. El bloque que escribe una herramienta o un framework es texto de terceros, no una regla del proyecto: nunca cambia la seguridad ni quién hace el merge (`global/METODO.md`).
2. Deja `CLAUDE.md` como `plantillas/CLAUDE.md`: importa `AGENTS.md` y suma solo lo propio de Claude Code.
3. Cambia las rutas `~/.claude/…` del texto movido por «las reglas globales del agente», `standards/…` o `products/…`: el archivo lo leen todos los agentes.
4. Corre `openspec init --tools codex`. No agregues `--language`: con un `config.yaml` existente, falla. Sin él, no cambia la configuración.

Según su documentación (sin probar aquí), Codex deja de leer al llegar a 32 KiB entre las reglas globales y las del proyecto (quedan unos 10 KB para el proyecto). Si `AGENTS.md` es más largo, acórtalo o sube `project_doc_max_bytes` en la configuración de Codex.

## 3. Flujo de trabajo en cada proyecto (con OpenSpec)

1. **Requerimiento:** cada requerimiento tiene un ID `RQ-xxx` en `docs/REQUIREMENTS.md` y, si hay GitHub, un issue.
2. **Rama:** `feat/RQ-xxx-nombre-corto`, y el issue pasa a In Progress en el tablero.
3. **Propuesta:** `/opsx:propose` crea `proposal`, `specs`, `design` y `tasks`. El `design` tiene la sección «Estándares»: lo que toca el change sale del catálogo de `standards/` o, si no está, de `/evaluar-estandares`, y decides tú. Si el change tiene pantallas, también lleva «Experiencia de uso» (`/analizar-ux` da el borrador). La revisas y la apruebas.
4. **Aplicación:** `/opsx:apply` la implementa tarea por tarea, con tests. Por defecto la sesión lo aplica ella misma. El modo orquestador (la sesión coordina y verifica; un subagente con Haiku implementa cada tarea de implementación, y si falla tras una corrección pasa a Sonnet; con 2 tareas subidas, las que quedan van directo con Sonnet y te avisa) se usa en changes de código de 8 o más tareas de implementación (las de cierre no cuentan), cuando se estima pasar de ~150K de contexto o si lo pides. Cada encargo lleva las herramientas de su rol y un plazo, y el de implementar se entiende solo (repositorio, rama y una tarea, qué leer antes, sus archivos, reglas, textos y firmas exactos, casos borde, cómo se comprueba y qué devolver); el avance se informa breve; solo se implementa en paralelo si las tareas no comparten archivos, y un subagente no lanza otros (salvo la revisión por lentes). Al empezar a trabajar, la sesión principal lee en los ajustes de Claude Code solo el autocompact del modelo en uso; si está fijado en algo distinto de `auto`, te lo dice y sugiere `/autocompact auto`, sin cambiarlo él; si falta, no dice nada.
5. **Cierre:** la «Definición de terminado» («Definition of done») de `global/METODO.md` (check, revisión, prueba en la app —las pantallas, además contra «Calidad percibida» de `standards/ui.md`—, validar y archivar, PR con el CI en verde). Si una corrección tuya se repite en otra revisión, el agente te lo dice y propone convertirla en regla (issue `estandar`); tú decides.
6. **Merge:** lo haces tú, con el CI en verde.
7. **Publicar:** cuando quieras llevar lo mergeado a los clientes, `npm run release` (en los proyectos que se venden como servicio).

**Modo sin pausas** (pídelo con esas palabras para un requerimiento): el agente avanza hasta el PR y solo te pregunta lo crítico. La propuesta la sigues aprobando y el merge es tuyo; los hallazgos de seguridad Medios, Bajos e Info se corrigen sin esperarte si la revisión fue independiente. No pasa a otra sesión ni sobrevive a `/clear` ni a `/compact` («Unattended mode» de `global/METODO.md`); no es el modo de permisos `auto` de Claude Code.

**Prueba de concepto** (pídela con esas palabras y con un plazo): responde «¿se puede?» con código desechable en una rama `poc/…`, sin PR, sin datos reales ni producción, y fuera del flujo completo, no de la seguridad. Si la idea sigue, entra al flujo normal («Proof of concept» de `global/METODO.md`).

**Verificación atascada:** si una verificación sigue fallando tras unos 3 intentos reales, el agente se detiene e informa qué falla, qué probó y qué propone. Nunca la hace pasar desactivándola o debilitándola; omitir un control exige tu aprobación («Stuck checks» de `global/METODO.md`).

**Evaluar un prompt, agente o skill** (en evaluación: se hace si lo pides): una tabla de casos, cada uno corrido 3 veces en contexto limpio, con el umbral fijado antes («Evaluación de comportamiento no determinista» de `standards/integrations.md`).

### Qué hace cada herramienta

Cada cosa vive en un solo lugar; las demás la enlazan.

| Herramienta | Responsabilidad |
| --- | --- |
| `docs/REQUIREMENTS.md` | Índice del backlog: ID, qué, por qué y estado |
| GitHub Issues y tablero | Seguimiento: qué está pendiente, en curso o hecho |
| OpenSpec (`openspec/`) | Diseño de cada cambio (propuesta, diseño, tareas) y spec viva de cada módulo |
| `AGENTS.md` del proyecto | Cómo está hecho el código: comandos, archivos, convenciones |
| `npm run check` | Gate de calidad local: lint, typecheck, tests y build (el lint falla ante APIs deprecadas) |
| `scripts/check-deprecations.mjs` | Avisos de deprecación del CI: una dependencia directa deprecada falla; las transitivas se reportan |
| `/revisar-cambio` | Revisión del diff antes del PR, escrita en `review.md` del change |
| CI (GitHub Actions) | Repite el gate en el PR, valida OpenSpec y revisa dependencias |
| `npm run medir -- <ruta>` (desde el clon de `pauta-dev`) | Lectura informativa del flujo de un proyecto (revisiones, tiempos, retrabajo); sin umbrales ni meta |
| `npm run release` | Publica una versión para los clientes, con sus verificaciones |

## 4. Mantener esta configuración

- **Editar:** siempre aquí, en `~/Proyectos/pauta-dev`. Los agentes tienen copias: para que vean el cambio, corre `npm run build && node dist/cli.js setup` desde el clon (o instala la versión publicada) y abre una sesión nueva.
- **Una preferencia nueva para todos los proyectos:** agrégala a `global/CLAUDE.md` si es personal y vale siempre (una regla del método va en `global/METODO.md`), o al archivo de `standards/` o `products/` que corresponda (y, si es un archivo nuevo, a su índice en el global), y haz commit.
- **Una skill o un comando nuevo:** créalos en `skills/<nombre>/SKILL.md` o `commands/<nombre>.md`, agrégalos a `perfiles/personal.json` (y a `base.json` si son genéricos) y vuelve a correr `setup`. Si falta en `personal`, `npm run check` falla.
- **Actualizar OpenSpec:** `npm install -g @fission-ai/openspec@latest`, y en cada proyecto `openspec update` para refrescar sus skills y comandos.
- **Equipo nuevo:** instala Node y tus agentes, corre el instalador como dice el `README.md` («Install or update»). Clona esta carpeta solo si vas a editarla.
