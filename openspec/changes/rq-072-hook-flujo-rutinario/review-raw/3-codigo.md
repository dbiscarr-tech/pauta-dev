Rango: 237bdda6a5f749bfc6896416c3d9d7341d6da593..fa2efdebf02390abddcb183b081081d1666feecd

**Modelo que responde:** `claude-sonnet-5-6` (Sonnet 5.6). Lente de código, segunda vuelta, contexto limpio. Modo sin pausas: no activo.

**Alcance:**
- El diff `9bdd52a..fa2efde`: `guard.mjs` (`options`, `WORK_HEAD`, `ROUTINE_GH`), el test nuevo, el delta de spec, `design.md`, `proposal.md`, `README.md`, `method-session.md`, `security.md`, `review.md`, `review-raw/` y la fila RQ-072. También `global/METODO.md`, por coherencia con la corrección de C3.
- `node --test src/claude-permissions.test.ts`: 15 pruebas, 0 fallos. `openspec validate rq-072-hook-flujo-rutinario --strict`: válido.
- Sondeos del hook por stdin, sin ejecutar los comandos. Líneas con 2000 opciones repetidas que terminan en `; git push --force` se niegan en unos 35 ms, así que C1/S1 queda corregido.
- Las etiquetas preguntan en `pr create`, `pr edit` e `issue edit`. No encontré ningún control anterior perdido.
- C3, C4 y C5 aparecen aplicados en los archivos que citaban. Sobre C3, ver C6.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C6 · `/Users/DiegoBiscar/Proyectos/pauta-dev/global/METODO.md:44`: la corrección de C3 llegó solo al anexo (`standards/method-session.md:19`). La regla global, que se carga siempre, sigue pidiendo preguntar antes de «publishing beyond the work branch and its PR», sin el issue, la tarjeta ni las ramas `docs/`. Escenario: un agente a mitad de la tarea, sin haber leído el anexo, tiene que mover la tarjeta o subir `docs/RQ-068-backlog`; el hook calla, pero la regla lo detiene a preguntar, que es lo que la decisión de C3 quería quitar. | Baja | espera al dueño | Pendiente |
| C7 · `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:589`: S3 señaló `--label` y también `--base`; la corrección quitó las etiquetas y declaró el reemplazo de texto, pero `--base` sigue pasando sobre cualquier PR y `README.md` y `standards/security.md` no lo declaran. Escenario verificado: `gh pr edit 1 --base main` da `none`; con otro número y otra rama, cambia el destino de un PR ajeno antes de que el dueño lo mergee. Hay que elegir entre declararlo o dejarlo fuera. | Baja | espera al dueño | Pendiente |
| C8 · `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-072-hook-flujo-rutinario/design.md:18`: la decisión 3 dice que `gh issue create` y `gh pr create` aceptan `--base`, `--head` y `--draft`, y ya no lista `--label` en esa línea. El código (`guard.mjs:585`) solo admite `--title`, `--body`, `--body-file` y `--label` en `issue create`. Escenario: `gh issue create --draft` pregunta, aunque el design lo da por permitido. Basta separar las dos listas. | Info | delegable | Pendiente |

**Descartados:**
- `gh issue create --label automerge` sigue pasando: la decisión de S3 lo deja a propósito y `README.md` y `security.md` lo dicen.
- Retroceso exponencial en `item-add`, `item-edit`, `issue edit`, `pr edit`, `WORK_PUSH` y los pasos `git add`: cada repetición empieza con un espacio obligatorio; los sondeos con líneas largas responden al instante.
- `WORK_HEAD` sin el espacio inicial: el espacio lo pone ahora `options`. `--head docs/a` pasa; `--head=docs/a` y `--draft--title x` preguntan.
- `--title x--draft` da `none`: es un valor literal, no una opción.
- El test de la línea larga exige `status` 0 con plazo de 5 s y un `deny`, así que fallaría con la expresión anidada anterior en los casos de `pr create`.
- Las tareas 3.3 a 3.7 siguen sin marcar, como corresponde.

**No comprobado:**
- No corrí `npm run check` completo, porque su build escribe en el repositorio. La cifra de 376 pruebas de `review.md` y `tasks.md` es anterior al test agregado en `2dea9a0`; conviene correr `check` de nuevo y anotar el resultado.
- No verifiqué las aprobaciones de `design.md` contra la sesión; eso queda para la lente de seguridad.

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-codigo.md` y `plantilla-review.md`.

Solo dejé un script de sondeo fuera del repositorio, en `/private/tmp/claude-502/s/343816755464/scratchpad/probe2.mjs`.
