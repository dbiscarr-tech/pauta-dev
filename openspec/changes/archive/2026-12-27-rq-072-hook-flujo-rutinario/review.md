# Revisiones de RQ-072

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `237bdda...9bdd52a`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** `guard.mjs`, sus tests, el delta de spec, los documentos y la fila de RQ-072.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `method-change-types.md`.
- **Resultado:** 5 hallazgos (1 medio, 2 bajos, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · duplica S1. `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:578-581,588`: la expresión de `gh pr create` anida cuantificadores (`options()` ya termina en `+` y va dentro de `(?:…\|WORK_HEAD)+`), con retroceso exponencial cuando la línea no encaja. Escenario medido, en la carpeta del proyecto: `gh pr create` + 24 veces `--label a` + ` !` tarda 1,9 s; con 26, 8 s; con 28, 31 s. Con 30 `--draft` y `; git push --force` no responde en 40 s, y `hooks.json` da 10 s, así que la negación que antes era inmediata no llega. Que Claude Code deje pasar o bloquee al vencer el plazo con `onFailure: block` es **plausible, no comprobado**; si deja pasar, se pierde un `deny` y la severidad sube. La expresión de `issue create` no lo sufre (40 etiquetas: 0,03 s). La corrección es técnica, pero puede afectar una negación. | Media | espera al dueño | Corregido (Diego, 2026-12-27): ver S1. |
| C2 · duplica S2. `guard.mjs:591-592`: `item-add` e `item-edit` no quedan ligados al repositorio del proyecto, aunque `proposal.md` promete el flujo «en el repositorio del proyecto de la sesión». Escenario: `gh project item-add 14 --owner victim --url https://github.com/victim/repo/issues/1` desde la carpeta del proyecto da `none`: solo se exige que `--owner` coincida con el dueño de la URL, sea quien sea. `item-edit` con IDs cambia tarjetas de cualquier tablero al que llegue el token. `design.md` (decisión 3) describe esta forma, así que hay que elegir entre acotar el código o la promesa y declarar el límite en README y `security.md`. | Baja | espera al dueño | Se deja como está: ver S2 (Diego, 2026-12-27). |
| C3 · `/Users/DiegoBiscar/Proyectos/pauta-dev/standards/method-session.md:19`: «Do not ask for the rest» sigue autorizando sin preguntar solo el push de `feat/` o `fix/`, y pide preguntar antes de publicar más allá de la rama de trabajo y su PR. La línea 7 y el hook ya tratan `docs/` como rutinario. Escenario: el agente tiene que subir `docs/RQ-068-backlog`; el hook calla, pero la regla de conducta no lo incluye y el agente puede detenerse a preguntar, que es lo que RQ-072 quería quitar. Decidir si la regla de conducta también cambia (incluidos los issues) es elegir comportamiento. | Baja | espera al dueño | Corregido (Diego, 2026-12-27): la regla de conducta incluye `docs/`, el issue, la tarjeta y el PR. |
| C4 · `method-session.md:7` y `README.md` («Agent permissions»): el texto insertado deja referencias ambiguas. En `method-session.md`, «This does not avoid the confirmation the hook asks for» queda justo después de la lista de formas que sí la evitan. En `README.md`, «It recognizes chained commands…» (el hook) queda después del párrafo sobre el riesgo y el destino. | Info | delegable | Corregido (delegado): la frase sobre la confirmación va antes de las formas rutinarias y el README nombra al hook. |
| C5 · `/Users/DiegoBiscar/Proyectos/pauta-dev/docs/REQUIREMENTS.md:78`: RQ-072 sigue en 📋 Backlog con la rama y el change en aplicación; la leyenda tiene 🔨 En curso. | Info | delegable | Corregido (delegado): la fila pasa a 🔨. |

Verificación de lo delegado: `npm run check`, 376 pruebas, 0 fallos (2026-12-27).

- **Descartados:** ver `review-raw/1-codigo.md`.

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `237bdda...9bdd52a`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** `guard.mjs` comparado con la base, `hooks.json`, tests, documentos y el change.
- **Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md`.
- **Resultado:** 4 hallazgos (1 medio por duplicar C1, 2 bajos, 1 informativo). Ninguna línea que la excepción deje pasar se ejecuta como otro comando.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · duplica C1. `agentes/claude-code/permisos/hooks/guard.mjs:588` (con `options`, línea 580): ReDoS. En `pr create` hay un `(…)+` dentro de otro `(…)+`, y el tiempo se multiplica por unas 4 veces cada 2 opciones cuando la línea no calza. Escenario **verificado**: `gh pr create` + 30 veces `--draft` + ` ; git push --force origin main`, en la carpeta del proyecto. La versión base la niega en 28 ms; la nueva no responde en 10 s, que es el `timeout` de `hooks.json`. Ocurre igual con 30 `--label a` y `rm -rf x`. Según la documentación, `onFailure: "block"` bloquea también por timeout desde Claude Code 2.1.295 (aquí hay 2.1.358), así que hoy falla cerrado. En una versión anterior, el `deny` se pierde y el comando sigue al modo de permisos. | Media | espera al dueño | Corregido (Diego, 2026-12-27): un solo nivel de repetición y test con 60 opciones. |
| S2 · duplica C2. `guard.mjs:591-592`: las tarjetas no están atadas al proyecto de la sesión, y el riesgo declarado es menor que el real. `item-add` solo exige que `--owner` y el dueño de `--url` coincidan entre sí, e `item-edit` acepta cualquier identificador. Escenario: `gh project item-add 1 --owner otra --url https://github.com/otra/r/issues/1` pasa sin pregunta (**verificado**) y escribe en el tablero de cualquier cuenta u organización donde el token tenga permiso. `proposal.md` dice «en el repositorio del proyecto de la sesión», y `README.md` y `standards/security.md:48` limitan el riesgo a ese repositorio. **Plausible**: si el tablero tiene activo el flujo de cierre automático, mover una tarjeta a Done cierra el issue. | Baja | espera al dueño | Se deja como está: el alcance queda declarado en README, `security.md`, design y proposal (Diego, 2026-12-27). |
| S3 · `guard.mjs:586-589`: `--label`, `--add-label`, `--remove-label` y `--base` pasan con cualquier valor y sobre cualquier número, y sus efectos no están entre los riesgos declarados. Escenario: `gh pr edit 1 --add-label automerge` pasa sin pregunta (**verificado**). **Plausible**: en un proyecto con automatización por etiqueta, eso dispara un merge o un despliegue, aunque el design dice que el merge sigue preguntando. Los workflows de este repositorio no reaccionan a etiquetas, pero el hook rige en todos los proyectos. Además, `issue edit N --body …` reemplaza el texto de un issue o PR ajeno, y lo declarado habla solo de «publicar». | Baja | espera al dueño | Corregido (Diego, 2026-12-27): sin etiquetas en `pr create`, `pr edit` ni `issue edit` (este también edita PR); el reemplazo de texto queda declarado. |
| S4 · `openspec/changes/rq-072-hook-flujo-rutinario/design.md:33` («Estándares») y `standards/security.md:48`: la relajación de la confirmación se atribuye a una decisión de Diego sin cita, sesión ni id de mensaje. `METODO.md` («Stuck checks») pide esos datos cuando se omite un control. Escenario: quien audite después no puede comprobar la aprobación con `verificar-aprobacion.mjs`. Si Diego considera que esto es un cambio de requerimiento aprobado y no la omisión de un control, se descarta. | Info | espera al dueño | Corregido (Diego, 2026-12-27): aprobaciones anotadas en `design.md`. |

- **Descartados:** ver `review-raw/1-seguridad.md`.

## 3. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `237bdda...fa2efde`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** las correcciones `9bdd52a..fa2efde`.
- **Anexos leídos:** `criterios-codigo.md` y `plantilla-review.md`.
- **Resultado:** 3 hallazgos (2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C6 · `/Users/DiegoBiscar/Proyectos/pauta-dev/global/METODO.md:44`: la corrección de C3 llegó solo al anexo (`standards/method-session.md:19`). La regla global, que se carga siempre, sigue pidiendo preguntar antes de «publishing beyond the work branch and its PR», sin el issue, la tarjeta ni las ramas `docs/`. Escenario: un agente a mitad de la tarea, sin haber leído el anexo, tiene que mover la tarjeta o subir `docs/RQ-068-backlog`; el hook calla, pero la regla lo detiene a preguntar, que es lo que la decisión de C3 quería quitar. | Baja | espera al dueño | Corregido (Diego, 2026-12-27): `METODO.md` nombra el issue y la tarjeta; las ramas `docs/` quedan en el anexo. |
| C7 · duplica S5. `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:589`: S3 señaló `--label` y también `--base`; la corrección quitó las etiquetas y declaró el reemplazo de texto, pero `--base` sigue pasando sobre cualquier PR y `README.md` y `standards/security.md` no lo declaran. Escenario verificado: `gh pr edit 1 --base main` da `none`; con otro número y otra rama, cambia el destino de un PR ajeno antes de que el dueño lo mergee. Hay que elegir entre declararlo o dejarlo fuera. | Baja | espera al dueño | Corregido (Diego, 2026-12-27): ver S5. |
| C8 · `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-072-hook-flujo-rutinario/design.md:18`: la decisión 3 dice que `gh issue create` y `gh pr create` aceptan `--base`, `--head` y `--draft`, y ya no lista `--label` en esa línea. El código (`guard.mjs:585`) solo admite `--title`, `--body`, `--body-file` y `--label` en `issue create`. Escenario: `gh issue create --draft` pregunta, aunque el design lo da por permitido. Basta separar las dos listas. | Info | delegable | Corregido (delegado): la decisión 3 lista cada comando por separado. |

Verificación de lo delegado: `npm run check`, 377 pruebas, 0 fallos (2026-12-27).

- **Descartados:** ver `review-raw/3-codigo.md`.

## 4. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `237bdda...fa2efde`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** las correcciones `9bdd52a..fa2efde` y `guard.mjs` entero.
- **Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md`.
- **Resultado:** 1 hallazgo (bajo). S1, S2 y S4 quedan completos; S3, salvo `--base`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S5 · duplica C7. `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:589`: resto de S3. S3 nombraba también `--base`, pero la decisión y la corrección tratan solo las etiquetas y el reemplazo de texto. `gh pr edit <n> --base <rama>` sigue pasando sobre cualquier PR del repositorio y con cualquier rama. Ese efecto no está en los riesgos aceptados de `README.md`, `standards/security.md` ni «Risks» del design (el design solo lista la opción), y la tabla que se mostró a Diego antes de su «si» no lo mencionaba. Escenario: `gh pr edit 1 --base main` da «sin pregunta» (**verificado**), así que un agente engañado puede cambiar el destino de un PR ajeno o ya revisado. **Plausible**: el dueño lo mergea en otra rama, o se activa un workflow que depende de la rama base. El merge sigue preguntando. | Baja | espera al dueño | Corregido (Diego, 2026-12-27): `--base` fuera de `gh pr edit`, con test. |

Aprobaciones de `design.md`, verificadas con `verificar-aprobacion.mjs` (código 0): `6e40d5dd` es el pedido que origina el change, no una aprobación; `c4923475` («ye») y `6570e424` («si») aprueban la propuesta y las correcciones. Detalle en `review-raw/4-seguridad.md`.

- **Descartados:** ver `review-raw/4-seguridad.md`.

Tras estas dos correcciones (una opción menos en el hook y una frase de la regla) no hubo otra vuelta de revisión; `npm run check`, 377 pruebas, 0 fallos (2026-12-27).
