Rango: b4d69004a66a65d0934636103618dc3adeaf55b5..a082c698b9f7f126d64825fcafc6d8de69dc0f8a

**Modelo:** `claude-sonnet-5-6`

**Alcance:** tercera ronda de la revisión de código, centrada en `fd8afe7..a082c69`: `guard.mjs`, sus tests, `standards/security.md`, specs, design y propuesta. Probé el hook pasando JSON por la entrada. `node --test src/claude-permissions.test.ts` dio 21 de 21. No ejecuté `npm run check` completo.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C10 · `agentes/claude-code/permisos/hooks/guard.mjs:549` Toda palabra que empieza por `PAUTA_AUTONOMO=` cuenta como asignación, aunque sea solo texto o una búsqueda lanzada por `find`. Escenario: `git commit -m 'PAUTA_AUTONOMO=1 turns the mode on'`, `git log -S PAUTA_AUTONOMO=` o `find standards -exec grep -l PAUTA_AUTONOMO= {} +` se niegan en el modo y preguntan fuera de él (comprobado en el modo); el último es una búsqueda, que la regla decidida en S10 exceptúa | Baja | espera al dueño | Pendiente |
| C11 · `agentes/claude-code/permisos/hooks/guard.mjs:683` `latestReviews` trae la última revisión de cada persona, y puede que un comentario posterior tape el pedido de cambios (plausible, sin comprobar contra GitHub). Escenario: sin revisiones obligatorias, alguien pide cambios y luego responde un hilo (`COMMENTED`); `reviewDecision` viene vacío y el merge a `integracion` pasa | Baja | espera al dueño | Pendiente |
| C12 · `openspec/changes/rq-071-modo-autonomo/specs/autonomous-mode/spec.md:21` La corrección de C5 quedó a medias: el escenario sigue titulado «Propuesta con una de esas cuatro» y las causas ya son cinco. Escenario: al archivar, la spec viva dice cuatro | Info | delegable | Pendiente |

Según la regla para parar anotada en `design.md`, C10 y C11 (Bajos) se declararían como límite en vez de corregirse. No encontré nada Medio ni superior.

**Descartados:**
- **`git config` de lectura:** formas como `git config --type=bool --get core.bare` o `-f <archivo> --list` se niegan en el modo. Falla hacia lo seguro y la spec deja pasar solo lo que es claramente una lectura. Las redirecciones (`2>&1`, `2>/dev/null`) y las tuberías no convierten una lectura en negación.
- **`judgeWorkPush`:** lee `push.default` de la carpeta actual y no la de `cd` o `-C`. El comentario de `WORK_BRANCH_PUSH` ya declara ese límite.
- **`judgeIntegrationPush`:** filtrar por el ref exacto es correcto, también si `ls-remote` falla o no devuelve salida.
- **`printf -vPAUTA_AUTONOMO 1` (opción pegada):** no se detecta. La variable queda en ese shell sin exportar, así que no vi un efecto en la sesión.
- **Cambio en `src/review-raw.test.ts`:** solo cambia el nombre del test y el mensaje.

**Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`.
