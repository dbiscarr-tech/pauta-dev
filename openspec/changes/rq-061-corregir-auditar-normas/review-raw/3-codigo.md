Rango: a74a81a432b01da61433c48f28fc705980f679d7..d298c36b170a664d84f5405feda67478f7cbcc06

**Modelo que responde:** `claude-sonnet-5-6`. Segunda pasada, lente de código.

**Alcance**
- Las correcciones del rango: `skills/auditar-normas/SKILL.md`, los dos tests, el delta `norms-audit`, `design.md`, `tasks.md` y `review.md`, contrastados con la skill en 905df04 y los hallazgos C1 a C7 y S1 a S3.
- Comprobado:
  - `src/content.test.ts` y `src/sessions-script.test.ts`: 68 en verde.
  - `openspec validate rq-061-corregir-auditar-normas --strict`: válido.
  - El `gh pr list` nuevo, en este repositorio: devuelve 55 PR.
  - Las tres aprobaciones de `design.md`: `verificar-aprobacion.mjs` las da por verificadas.
  - No corrí `npm run check` completo, porque el `build` escribe `dist`.
- C1 a C7, S1 y S3 quedan resueltos, con las salvedades de C8 y C9. S2 queda resuelto solo en parte (C10).

Rutas bajo `/Users/DiegoBiscar/Proyectos/pauta-dev/`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C8 · `skills/auditar-normas/SKILL.md:37` (y `openspec/changes/rq-061-corregir-auditar-normas/specs/norms-audit/spec.md:31-33`) `git log --first-parent --no-merges origin/main` toma como commit directo a `main` cada PR mergeado con squash o rebase. Escenario: auditar `~/Proyectos/security-strategy-tracker-ia`, donde `main` tiene 149 commits sin merge en la primera línea y 148 terminan en `(#N)`: el informe marcaría PR mergeados como ❌ «push a main». La skill en 905df04 usaba el mismo comando, y la corrección de S1 lo restituyó sin descontar los commits que pertenecen a un PR. | Media | delegable | Pendiente |
| C9 · `skills/auditar-normas/SKILL.md:32-35` La corrección de C3 borró «la revisión de código antes de `gh pr create`», que estaba en a74a81a y en 905df04, y ninguna otra línea de la skill pide comprobar el orden. Escenario: se abre y mergea un PR y la revisión corre después; `sesiones.py` la cuenta en la rama y el paso se da por cumplido. | Baja | delegable | Pendiente |
| C10 · `skills/auditar-normas/SKILL.md:51` «Las rutas van sin la carpeta personal (`~/…`)» no quita el nombre de usuario de las carpetas que el informe debe anotar: `sesiones.py` imprime `<carpeta>/projects/<ruta del proyecto con guiones>`. Escenario: en este repositorio, público, queda `~/.claude/projects/-Users-<usuario>-Proyectos-pauta-dev`, y lo mismo pasaría en un issue. Es un resto de S2, por eso espera al dueño. | Baja | espera al dueño | Pendiente |

**Descartados**
- `--limit 1000`: el comando con todos sus campos funciona aquí. No probé un repositorio con cientos de PR.
- `verificar-aprobacion.mjs buscar`: la sintaxis coincide con el script instalado, que lee las mismas carpetas. Una cita corta como «si» solo encuentra mensajes completos, y eso es lo esperado.
- Test de la línea de tiempo (C6): cubre el filtro por rama y las marcas «a Diego» y «subagente».
- Nombre de una carpeta de configuración que mencione una organización (parte de S2): la propuesta aprobada solo pedía quitar la ruta personal.
- La búsqueda de commits directos no es una de las tres comprobaciones de la spec: es la restitución que Diego aprobó para S1.

**Anexos leídos:** `criterios-codigo.md` y `plantilla-review.md` de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`, y `/Users/DiegoBiscar/.claude-personal/standards/method-change-types.md`.

No encontré en lo leído instrucciones ajenas a la revisión. No edité ni creé archivos.
