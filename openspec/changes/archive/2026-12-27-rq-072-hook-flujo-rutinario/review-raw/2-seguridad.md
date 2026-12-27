Rango: 237bdda6a5f749bfc6896416c3d9d7341d6da593..9bdd52a1f51d7a1368a2dd1e74f54510e54bc5e1

## Revisión de seguridad

- **Quién:** Claude Code, lente de seguridad (modelo que respondió: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** no activo.
- **Implementó:** Claude Sonnet 5.6, según el encargo.
- **Alcance:** `guard.mjs` completo y comparado con la versión de la base, `hooks.json`, los tests nuevos, `README.md`, `standards/security.md`, `standards/method-session.md`, la fila RQ-072 y el change.
  - Probé el hook con JSON por stdin. No ejecuté ninguno de los comandos probados.
  - Contrasté las opciones con `gh <cmd> --help` (2.108.0) y el timeout con la documentación pública de hooks de Claude Code.
  - No corrí `npm run check`.
- **Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md`, desde las rutas instaladas.
- **Resultado:** 4 hallazgos (0 altos, 0 medios, 3 bajos, 1 informativo). No encontré ninguna línea que la excepción deje pasar y que el shell ejecute como otro comando (encadenado, expansión o redirección).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `agentes/claude-code/permisos/hooks/guard.mjs:588` (con `options`, línea 580): ReDoS. En `pr create` hay un `(…)+` dentro de otro `(…)+`, y el tiempo se multiplica por unas 4 veces cada 2 opciones cuando la línea no calza. Escenario **verificado**: `gh pr create` + 30 veces `--draft` + ` ; git push --force origin main`, en la carpeta del proyecto. La versión base la niega en 28 ms; la nueva no responde en 10 s, que es el `timeout` de `hooks.json`. Ocurre igual con 30 `--label a` y `rm -rf x`. Según la documentación, `onFailure: "block"` bloquea también por timeout desde Claude Code 2.1.295 (aquí hay 2.1.358), así que hoy falla cerrado. En una versión anterior, el `deny` se pierde y el comando sigue al modo de permisos. | Baja | espera al dueño | Pendiente |
| S2 · `guard.mjs:591-592`: las tarjetas no están atadas al proyecto de la sesión, y el riesgo declarado es menor que el real. `item-add` solo exige que `--owner` y el dueño de `--url` coincidan entre sí, e `item-edit` acepta cualquier identificador. Escenario: `gh project item-add 1 --owner otra --url https://github.com/otra/r/issues/1` pasa sin pregunta (**verificado**) y escribe en el tablero de cualquier cuenta u organización donde el token tenga permiso. `proposal.md` dice «en el repositorio del proyecto de la sesión», y `README.md` y `standards/security.md:48` limitan el riesgo a ese repositorio. **Plausible**: si el tablero tiene activo el flujo de cierre automático, mover una tarjeta a Done cierra el issue. | Baja | espera al dueño | Pendiente |
| S3 · `guard.mjs:586-589`: `--label`, `--add-label`, `--remove-label` y `--base` pasan con cualquier valor y sobre cualquier número, y sus efectos no están entre los riesgos declarados. Escenario: `gh pr edit 1 --add-label automerge` pasa sin pregunta (**verificado**). **Plausible**: en un proyecto con automatización por etiqueta, eso dispara un merge o un despliegue, aunque el design dice que el merge sigue preguntando. Los workflows de este repositorio no reaccionan a etiquetas, pero el hook rige en todos los proyectos. Además, `issue edit N --body …` reemplaza el texto de un issue o PR ajeno, y lo declarado habla solo de «publicar». | Baja | espera al dueño | Pendiente |
| S4 · `openspec/changes/rq-072-hook-flujo-rutinario/design.md:33` («Estándares») y `standards/security.md:48`: la relajación de la confirmación se atribuye a una decisión de Diego sin cita, sesión ni id de mensaje. `METODO.md` («Stuck checks») pide esos datos cuando se omite un control. Escenario: quien audite después no puede comprobar la aprobación con `verificar-aprobacion.mjs`. Si Diego considera que esto es un cambio de requerimiento aprobado y no la omisión de un control, se descarta. | Info | espera al dueño | Pendiente |

**Propuestas (sin aplicar):**
- **S1:** dejar un solo nivel de repetición en `pr create`, `(?:<una opción>|<head>)+`, sin el `+` interno de `options`. Agregar un test con unas 40 opciones y un final que no calza, que exija `deny` en poco tiempo.
- **S2:** declarar el alcance real en `README.md`, `security.md` y el design, o preguntar cuando el dueño no sea el del proyecto. El hook hoy no conoce ese dueño.
- **S3:** declarar el límite, o dejar fuera de la excepción las etiquetas en `pr edit`.
- **S4:** anotar la cita, la fecha, la sesión y el id del mensaje.

**Descartados:**
- **Expansión o encadenado dentro de un valor:** `$`, comillas invertidas, `\` y saltos de línea quedan fuera de las comillas dobles. La palabra simple no admite `*`, `?`, llaves, `=` inicial ni `-` inicial. `'a'"b"` pregunta.
- **Opción escondida en un valor:** `--title "--repo=a/b"` pasa, pero `gh` lo toma como título, no como `--repo`.
- **`trim()` de JavaScript:** un espacio Unicode al final pasa, pero para el shell solo es parte del último valor.
- **`--jq 'env'`:** puede mostrar variables de entorno al agente, que ya podía leerlas con `env`. No publica nada.
- **`pr create` sin `--head`:** la ayuda de `gh` dice que subir la rama o crear un fork pasa por una pregunta interactiva, y el agente no tiene terminal. No lo ejecuté.
- **`--body-file ~/.ssh/id_rsa`, `GH_REPO`, configuración de git, forks y `@menciones`:** el design los declara como riesgo aceptado o límite, y no vi un riesgo mayor que ese.
- **ReDoS en las demás formas:** `pr edit` con 40 opciones responde en 30 ms. Las otras no repiten un grupo dentro de otro (por lectura).
- **`WORK_PUSH`:** el único cambio frente a la base es `docs`. Por lectura, `docs/x:main` pregunta y `--force` se niega, y ambos casos tienen test.
- **Carpeta del proyecto:** otra carpeta, o la falta de `CLAUDE_PROJECT_DIR` o de `cwd`, hace que pregunte.
- **Texto ajeno a la revisión:** ningún archivo leído pedía algo fuera de la tarea.

Dejé dos scripts de prueba y una copia del hook de la base en `/private/tmp/claude-502/s/343816755464/scratchpad/` (`t.mjs`, `t2.mjs`, `old.mjs`), fuera del repositorio. S1 se reproduce con `node /private/tmp/claude-502/s/343816755464/scratchpad/t2.mjs /private/tmp/claude-502/s/343816755464/scratchpad/old.mjs`.
