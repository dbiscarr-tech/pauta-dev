Rango: 237bdda6a5f749bfc6896416c3d9d7341d6da593..9bdd52a1f51d7a1368a2dd1e74f54510e54bc5e1

**Modelo que responde:** `claude-sonnet-5-6` (Sonnet 5.6). Lente de código, contexto limpio. Modo sin pausas: no activo.

**Alcance:**
- `guard.mjs`: `WORK_BRANCH_PUSH` con `docs/`, `ROUTINE_GH` e `inProjectFolder`, comparados con el diff, y `hooks.json`.
- Los tests nuevos, el delta de spec contra la spec viva, `proposal.md`, `design.md`, `tasks.md`, `README.md`, `method-session.md`, `security.md` y la fila RQ-072.
- Comprobaciones: sondeos por stdin sin ejecutar los comandos; `npm test` con 376 pruebas y 0 fallos (no corrí `npm run check` completo); `openspec validate rq-072-hook-flujo-rutinario --strict` válido.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:578-581,588`: la expresión de `gh pr create` anida cuantificadores (`options()` ya termina en `+` y va dentro de `(?:…\|WORK_HEAD)+`), con retroceso exponencial cuando la línea no encaja. Escenario medido, en la carpeta del proyecto: `gh pr create` + 24 veces `--label a` + ` !` tarda 1,9 s; con 26, 8 s; con 28, 31 s. Con 30 `--draft` y `; git push --force` no responde en 40 s, y `hooks.json` da 10 s, así que la negación que antes era inmediata no llega. Que Claude Code deje pasar o bloquee al vencer el plazo con `onFailure: block` es **plausible, no comprobado**; si deja pasar, se pierde un `deny` y la severidad sube. La expresión de `issue create` no lo sufre (40 etiquetas: 0,03 s). La corrección es técnica, pero puede afectar una negación. | Media | espera al dueño | Pendiente |
| C2 · `guard.mjs:591-592`: `item-add` e `item-edit` no quedan ligados al repositorio del proyecto, aunque `proposal.md` promete el flujo «en el repositorio del proyecto de la sesión». Escenario: `gh project item-add 14 --owner victim --url https://github.com/victim/repo/issues/1` desde la carpeta del proyecto da `none`: solo se exige que `--owner` coincida con el dueño de la URL, sea quien sea. `item-edit` con IDs cambia tarjetas de cualquier tablero al que llegue el token. `design.md` (decisión 3) describe esta forma, así que hay que elegir entre acotar el código o la promesa y declarar el límite en README y `security.md`. | Baja | espera al dueño | Pendiente |
| C3 · `/Users/DiegoBiscar/Proyectos/pauta-dev/standards/method-session.md:19`: «Do not ask for the rest» sigue autorizando sin preguntar solo el push de `feat/` o `fix/`, y pide preguntar antes de publicar más allá de la rama de trabajo y su PR. La línea 7 y el hook ya tratan `docs/` como rutinario. Escenario: el agente tiene que subir `docs/RQ-068-backlog`; el hook calla, pero la regla de conducta no lo incluye y el agente puede detenerse a preguntar, que es lo que RQ-072 quería quitar. Decidir si la regla de conducta también cambia (incluidos los issues) es elegir comportamiento. | Baja | espera al dueño | Pendiente |
| C4 · `method-session.md:7` y `README.md` («Agent permissions»): el texto insertado deja referencias ambiguas. En `method-session.md`, «This does not avoid the confirmation the hook asks for» queda justo después de la lista de formas que sí la evitan. En `README.md`, «It recognizes chained commands…» (el hook) queda después del párrafo sobre el riesgo y el destino. | Info | delegable | Pendiente |
| C5 · `/Users/DiegoBiscar/Proyectos/pauta-dev/docs/REQUIREMENTS.md:78`: RQ-072 sigue en 📋 Backlog con la rama y el change en aplicación; la leyenda tiene 🔨 En curso. | Info | delegable | Pendiente |

**Descartados:**
- `docs/x:main`, `main` y el forzado sobre `docs/`: siguen preguntando o se niegan.
- Valores: `--title="x"`, `--body` multilínea y `\` preguntan (falla hacia preguntar). Los globs, llaves, `$`, comillas invertidas y redirecciones no encajan en la expresión.
- `--body-file` con cualquier ruta (por ejemplo `~/.ssh/id_ed25519`) da `none`: es el riesgo aceptado y declarado en design, README y `security.md`; lo valora la lente de seguridad.
- `--body-file "-"` pasa, pero no admite tubería ni heredoc, así que no inyecta contenido.
- `item-edit --id a` sin campo pasa: sin los demás datos no tiene efecto útil.
- `cwd` con barra final o por enlace simbólico pregunta (lado seguro).
- Delta de spec: los escenarios anteriores de los tres requisitos modificados se conservan.
- Tests: fallarían si se quitara la condición de carpeta, el ancla de línea o `docs/`. No cubren C1.
- Sin dependencias nuevas ni pantallas.

**No comprobado:** que Claude Code entregue al hook un `CLAUDE_PROJECT_DIR` idéntico al `cwd` en una sesión real; los tests y los sondeos lo fijan a mano. Si difiriera, la excepción no se aplicaría y seguiría preguntando. La tarea 3.4, tal como está escrita (pasar comandos por stdin), tampoco lo comprobaría.

**Anexos leídos:** `criterios-codigo.md` y `plantilla-review.md` (de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`), y `/Users/DiegoBiscar/.claude-personal/standards/method-change-types.md`.

**Aviso:** durante la revisión apareció sin seguimiento `openspec/changes/rq-072-hook-flujo-rutinario/review-raw/1-seguridad.md`, que por el nombre es de la lente de seguridad. No lo leí ni lo toqué, y yo no lo creé.
