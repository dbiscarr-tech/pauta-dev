Rango: 905df04fd1978c5f0b6528710bf18c6781ec732d..f6a0dc9fc92901733a32bf3740434282027177fd

**Modelo que responde:** `claude-sonnet-5-6`. Lente de código, sobre todo el cambio.

**Alcance**
- Revisé todo el rango, que parte del merge-base con `origin/main`:
  - `skills/auditar-normas/SKILL.md` y `sesiones.py`, contra su versión en 905df04.
  - `global/METODO.md`, `standards/delivery.md`, `docs/` y los tests de `src/`.
  - El change completo: proposal, design, tasks, los dos deltas, `review.md` y los cuatro informes de `review-raw/`.
  - Las correcciones de 82e5fd2 y d57f91c.
- Comprobado:
  - `src/content.test.ts` y `src/sessions-script.test.ts`: 68 en verde.
  - `openspec validate rq-061-corregir-auditar-normas --strict`: válido.
  - La aprobación de S4, S5, S6 y C10 (mensaje `bef2a07a…`): verificada con el script instalado.
  - No corrí `npm run check` completo, porque el `build` escribe `dist`.
- C8, C9 y C10 van con la decisión «Pendiente», como pediste. En `review.md` ya figuran corregidas: C8 queda resuelta, C10 también, y C9 solo en parte (ver C11).

Rutas bajo `/Users/DiegoBiscar/Proyectos/pauta-dev/`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C8 · `skills/auditar-normas/SKILL.md:37` (y `openspec/changes/rq-061-corregir-auditar-normas/specs/norms-audit/spec.md:31-33`) `git log --first-parent --no-merges origin/main` toma como commit directo a `main` cada PR mergeado con squash o rebase. Escenario: auditar `~/Proyectos/security-strategy-tracker-ia`, donde `main` tiene 149 commits sin merge en la primera línea y 148 terminan en `(#N)`: el informe marcaría PR mergeados como ❌ «push a main». La skill en 905df04 usaba el mismo comando, y la corrección de S1 lo restituyó sin descontar los commits que pertenecen a un PR. | Media | delegable | Pendiente |
| C9 · `skills/auditar-normas/SKILL.md:32-35` La corrección de C3 borró «la revisión de código antes de `gh pr create`», que estaba en a74a81a y en 905df04, y ninguna otra línea de la skill pide comprobar el orden. Escenario: se abre y mergea un PR y la revisión corre después; `sesiones.py` la cuenta en la rama y el paso se da por cumplido. | Baja | delegable | Pendiente |
| C10 · `skills/auditar-normas/SKILL.md:51` «Las rutas van sin la carpeta personal (`~/…`)» no quita el nombre de usuario de las carpetas que el informe debe anotar: `sesiones.py` imprime `<carpeta>/projects/<ruta del proyecto con guiones>`. Escenario: en este repositorio, público, queda `~/.claude/projects/-Users-<usuario>-Proyectos-pauta-dev`, y lo mismo pasaría en un issue. Es un resto de S2, por eso espera al dueño. | Baja | espera al dueño | Pendiente |
| C11 · `skills/auditar-normas/SKILL.md:33` (y `skills/auditar-normas/sesiones.py:115-122`) La corrección de C9 manda comparar el orden con `gh pr create` «en las sesiones», pero la línea de tiempo no muestra ese comando: solo lista `Skill`, `Agent`, `ReportFindings` y textos sobre revisión. La tabla solo da conteos. Escenario: una rama con `revisar-cambio=1` y `pr=1`, con la revisión corrida después de abrir el PR; la salida del script no permite saber el orden, y el `gh pr list` del paso 2 no pide `createdAt`. | Baja | delegable | Pendiente |

**Descartados**
- **Commits por squash o rebase (arreglo de C8):** `gh api …/commits/<sha>/pulls` devuelve los PR que introdujeron un commit de la rama por defecto.
- **`sesiones.py`:**
  - Usa las mismas tres fuentes de carpetas que `verificar-aprobacion.mjs`.
  - Cuenta por `uuid` sin repetidos.
  - La tabla y la línea de tiempo conservan la lógica anterior.
  - Las entradas con formas raras en `message` o `content` fallaban igual antes del cambio.
- **`METODO.md`, `delivery.md`, docs y el delta `change-review`:** quedan coherentes con lo quitado, y el delta conserva los dos escenarios del requisito original. La spec viva cambia al archivar.
- **Reglas de citas (S4 y S5) y destino público del issue (S6):** la skill, el delta y las anclas del test coinciden.
- **Filas ✅ con issues del repositorio anterior (`ia_dev#N`) en el paso 3:** la skill en 905df04 pedía lo mismo, y `AGENTS.md`, que la auditoría lee, lo explica.
- **Nombre de `security-strategy-tracker-ia` (privado) en la fila C8 de `review.md` y en `review-raw/3-codigo.md`:** ese nombre ya aparece en archivos de `origin/main`, que es público.

**Anexos leídos:** `criterios-codigo.md` y `plantilla-review.md` de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`, y `/Users/DiegoBiscar/.claude-personal/standards/method-change-types.md`.

No encontré en lo leído instrucciones ajenas a la revisión. No edité ni creé archivos.
