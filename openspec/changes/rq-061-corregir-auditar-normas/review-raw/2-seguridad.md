Rango: 905df04fd1978c5f0b6528710bf18c6781ec732d..a74a81a432b01da61433c48f28fc705980f679d7

## Revisión de seguridad: RQ-061

- **Modelo que responde:** Claude Opus 5.6 (`claude-opus-5-6`), 2026-12-22.
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los tres commits del rango. Contexto limpio y otro modelo: independiente «sí».
- **Modo sin pausas:** no activo. Todo espera al dueño.
- **Tipo:** metodología o contenido. Pide lente de seguridad porque cambia una skill que lee texto de terceros y «Tools by role» de `METODO.md`.
- **Alcance:**
  - `skills/auditar-normas/SKILL.md` y `sesiones.py`, comparados con su versión en 905df04.
  - `global/METODO.md`, `standards/delivery.md`, los tests de `src/`, `docs/` y el change.
  - Quién usa la skill: `revisar-cambio/SKILL.md`, `README.md`, el perfil `personal` y los tests.
  - Corrí `sesiones.py` solo con datos inventados y un `HOME` temporal. Contó una vez el `uuid` repetido y nombró las dos carpetas leídas.
  - No corrí `npm run check`.
- **Resultado:** 3 hallazgos (0 altos, 1 medio, 1 bajo, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `skills/auditar-normas/SKILL.md:29-36` (y `openspec/changes/rq-061-corregir-auditar-normas/design.md`, «Sin reemplazo para lo quitado»). Se pierde la búsqueda de commits directos a `main` (`git log --first-parent --no-merges origin/main`), que detectaba si se cumplía «never push to `main`». La propuesta dice que quita «ramas y commits», pero el design no nombra esta pérdida: solo cita el formato de commits, las excepciones del catálogo y el paso de deprecación. Nada equivalente la cubre: `METODO.md` dice que es una regla de conducta que el token no impone; la API devuelve `protected: false` para `main` de este repositorio; `guard.mjs` pregunta, no niega, ante un push normal a `main`, y solo en Claude Code. Escenario: un agente sin ese hook, o una confirmación aceptada por error, sube un commit directo a `main`. No hay PR, y el paso 2 solo recorre `gh pr list --state merged`, así que la auditoría no lo informa. Antes salía ❌. Propuesta: agregar esa línea al paso 2, o anotar en el design que se acepta perderla. | Media | espera al dueño | Pendiente |
| S2 · `skills/auditar-normas/SKILL.md:21`, `:46` y `:49-51`. El informe debe anotar las carpetas leídas, que ahora incluyen todas las de configuración registradas, y comparar con los otros proyectos de `~/Proyectos`. La skill no pide omitir rutas personales ni nombres de clientes antes de publicarlo. El design (Risks) lo mitiga con «solo las sesiones de la carpeta de ese proyecto», pero el paso 4 corre el script sobre los demás proyectos. Escenario: se audita este repositorio, que es público; `sesiones.py:107` imprime rutas absolutas con el usuario y el nombre de cada carpeta de configuración (una puede llevar el nombre de una organización), y el informe suma ramas de otro proyecto. Si luego se commitea `docs/auditorias/AAAA-MM-DD.md` (no está en `.gitignore`) o se crean los issues ofrecidos en el cierre, eso queda público. Atenuante: el informe no se commitea solo y los issues se ofrecen, no se crean. La comparación entre proyectos ya existía; lo nuevo es leer varias carpetas y anotarlas. Propuesta: anotar las carpetas sin la ruta personal y, en un repositorio público, dejar fuera del informe y de los issues los nombres y ramas de otros proyectos. | Baja | espera al dueño | Pendiente |
| S3 · `openspec/changes/rq-061-corregir-auditar-normas/design.md`, «Aprobación». La aprobación se anotó como «si», con fecha pero sin `session_id` ni `uuid`, y el change quita comprobaciones de seguridad (permisos en el código, permisos cubiertos por tests, `.env` versionados). «Excepciones a un control de seguridad» de `standards/security.md` pide cita, fecha, `session_id` y `uuid`. Escenario: otra sesión intenta comprobar quién aceptó quitarlas y con «si» no puede, porque el script exige una cita más larga. El alcance sí tiene un mensaje verificable (abajo). Es Info porque aplicar esa norma a recortar una auditoría es interpretable. Propuesta: anotar en el design ese mensaje con sus ids. | Info | espera al dueño | Pendiente |

**Aprobación contrastada** con `verificar-aprobacion.mjs` de la carpeta instalada. Busqué yo el mensaje, porque el design no trae ids:
- `verificar "reducela a las 3 comprobaciones" --sesion 9b1078fe-287a-422b-aebd-33e6e9816901 --uuid ce949928-c777-40fa-a7f2-ce0ef9fe17f6` salió con 0: «verificado (2026-12-22T18:22:20.651Z)», mensaje completo «reducela a las 3 comprobaciones».
- Aprueba reducir la skill. No menciona la pérdida de S1.
- El «si» posterior a la propuesta **no lo verifiqué**.

**Descartados**
- **Texto de terceros como instrucción:** mejora. La skill dice ahora que transcripciones, PR e issues son datos, y un test lo ancla; la versión anterior no lo decía.
- **Permisos de la skill:** bajan. Ya no crea un worktree ni corre `npm ci` y `npm run check`, y la excepción de `METODO.md` se quitó a la vez. El delta de `change-review` actualiza la spec al archivar.
- **Rutas en `sesiones.py`:** el nombre del proyecto se reduce a `[A-Za-z0-9-]`, `glob.escape` cubre la carpeta y las carpetas salen de `HOME`, el entorno y un manifiesto del mismo usuario. No usa red, shell ni `eval`, y no escribe.
- **Omitir por `uuid` repetido:** esconder una entrada exige escribir en las transcripciones del propio usuario, límite ya declarado en `standards/security.md`.
- **Caracteres de control en la línea de tiempo:** se imprimen sin filtrar (lo comprobé), pero ya pasaba antes del diff.
- **Quitar la búsqueda de permisos y secretos en el código:** está declarado en la propuesta. `/revisar-cambio` revisa cada diff y Betterleaks el historial en el CI. Lo que se pierde es el repaso del código completo ya existente.
- **`standards/delivery.md`:** las líneas «sin verificación automática» dicen la verdad y no quitan ningún control del CI.
- **Quién hace el merge, CI en verde, revisiones «no» o «parcial» y «Corregido (delegado)»:** se conservan en el paso 2.
- **Credenciales de producción, merge delegado y dependencias:** el diff no agrega nada de eso.

**Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md`, completos, de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`. No abrí `method-change-types.md`: tomé el tipo de `AGENTS.md`.

**Avisos**
- Superé el plazo de 10 minutos: una tanda de comandos tardó 1 h 39 min en volver.
- Quedó sin borrar `/private/tmp/claude-502/s/737557750500/scratchpad/sec061`, con datos inventados. El hook negó el borrado recursivo y no lo rodeé.
- `git status` muestra sin rastrear `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-061-corregir-auditar-normas/review-raw/`. No la creé ni la leí.
- No encontré en lo leído instrucciones ajenas a la revisión.
