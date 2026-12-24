# Revisiones de RQ-065

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente revisor (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-24, sobre `a3c3e3f8d1a039297549c076d63b2dc91d9a7c30...fc6901e047340d089620b50ec8fdf1b658c84418`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** los 9 archivos del rango contra la fila RQ-065 y los artefactos del change.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`.
- **Resultado:** 3 hallazgos (0 altos, 0 medios, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `global/METODO.md:36` La prohibición de esconder la escritura en un heredoc queda solo en el anexo, que ya no se exige antes del primer commit, push o `gh`. El núcleo dice solo «never hidden in a script», mientras `method-session.md:7` y la spec `low-interaction` («NO DEBE ... esconderlos en un script o heredoc») incluyen el heredoc. La tabla «Controles que se recortan» de `proposal.md` no lo lista. Escenario: una sesión que no leyó el anexo mete el `gh issue create` o el `git push` en un heredoc junto a otras líneas → ninguna regla cargada lo prohíbe de forma explícita (el hook puede preguntar, pero no lo comprobé para este caso). Corrección posible: agregar «or a heredoc that holds them» (un mensaje de commit sí puede usar heredoc); cabe bajo 16 KiB. | Baja | delegable | Corregido (delegado): «One action per command» nombra el heredoc; lo ancla `src/content.test.ts` |
| C2 · (duplica S1) `global/METODO.md:32` (plausible) La excepción «unless a loaded skill already fixes that assignment» no dice qué significa fijar un encargo. El delta de spec exige que la skill fije qué devolver, plazo, cuándo termina y avisos, pero ese criterio no está en las reglas cargadas. Escenario: la sesión corre `/disenar-interfaz` en modo recorrer, cuya línea 31 define «El encargo lleva ...» e «Informa por tarea», sin plazo ni avisos → puede dar el encargo por fijado, no leer el anexo y lanzar los subagentes sin plazo ni regla de avisos. Corrección posible: decir en la regla que la excepción vale cuando la skill fija esos cuatro puntos. | Baja | delegable | Corregido: la excepción nombra solo las lentes de `/revisar-cambio` (decisión de Diego, 2026-12-24) |
| C3 · `src/content.test.ts:962` Los tests nuevos anclan la excepción, pero no la obligación que se mantiene («before writing one, read ... method-delegation.md»), que es el escenario «Encargo escrito por la sesión» del delta. Tampoco anclan «qué devolver», uno de los cuatro puntos que la spec exige a la skill. El test de la línea 247 solo comprueba que el nombre del anexo aparezca en `METODO.md`. Escenario: un cambio futuro borra «before writing one, read» y deja el nombre del archivo, o borra «qué devolver» del encargo → `npm run check` sigue en verde. | Info | delegable | Corregido (delegado): el test ancla la lectura que se mantiene y «qué devolver» |

- **Descartados:** el anexo de delegación aplicable a un revisor ya está en el encargo de la skill; los límites y la regla de cuerpos largos siguen en `METODO.md`; la frase quitada de la introducción sigue en «Lentes como subagentes»; `standards/security.md` sigue siendo cierto.
- **Verificación tras la corrección:** `npm run check` en verde.

## 1. Revisión de seguridad

- **Quién:** Claude Code, subagente revisor (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-24, sobre `a3c3e3f8d1a039297549c076d63b2dc91d9a7c30...fc6901e047340d089620b50ec8fdf1b658c84418`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** los 9 archivos del rango, cada control movido o reescrito contra su versión anterior y `guard.mjs` probado con 12 comandos.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`.
- **Resultado:** 2 hallazgos (0 altos, 0 medios, 2 bajos, 0 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · (duplica C2) `global/METODO.md:32` La excepción a leer el anexo de delegación es más amplia que lo que dicen el design y la spec. Vale para cualquier «loaded skill» que «already fixes that assignment», y `/revisar-cambio` figura solo como ejemplo («as»). No recoge la condición de la spec: que la skill fije qué devolver, el plazo, cuándo termina y los avisos. Tampoco dice que la skill deba ser una instalada por el dueño. Escenario: la sesión carga `/disenar-interfaz`, que en su modo recorrer (`skills/disenar-interfaz/SKILL.md:31`) detalla el encargo de un subagente por rol, sin plazo ni avisos. La sesión se acoge a la excepción, no lee el anexo y lanza subagentes con navegador sin plazo ni revisión al vencer. Lo mismo vale para una skill que traiga el repositorio en el que se trabaja. Siguen vigentes las herramientas por rol, las definiciones y «un nivel». Propuesta: limitar la excepción a las lentes de `/revisar-cambio`, o escribir la condición de la spec en `METODO.md`. | Baja | espera al dueño | Corregido: la excepción nombra solo las lentes de `/revisar-cambio` (decisión de Diego, 2026-12-24) |
| S2 · `openspec/changes/rq-065-lectura-de-anexos/design.md:21` y `proposal.md:6` y `:22` Los controles de reemplazo se describen como más fuertes de lo que son. El design dice «el hook pide confirmación; nada pasa sin preguntar» y la propuesta, que la regla «la impone el hook» y que «una cadena no aceptada pide confirmación». `standards/security.md:55` dice lo contrario: «Es una norma de conducta: ningún control la impone». Escenario comprobado con `guard.mjs`: `git commit -m "a"; git commit -m "b"; npm test`, `git commit -F m.txt && git tag v1` y `bash publish.sh` no reciben ninguna pregunta del hook. Un script con `git push` o `gh pr create` dentro pasa el hook sin aviso; solo queda detrás el modo de permisos. Sí pregunta cuando el `git push` o el `gh` que escribe está a la vista en una cadena no aceptada. Además, Copilot, Cursor y Windsurf no tienen política de permisos (`"permisos": null`). El recorte se aprobaría con un control parcial que no enumera lo que no cubre. Propuesta: corregir las tres frases y decir qué no cubre (cadenas solo con commits, scripts y agentes sin política). La regla de `METODO.md` no necesita cambiar por esto. | Baja | espera al dueño | Corregido: `proposal.md` y `design.md` declaran el control parcial y lo que no cubre (decisión de Diego, 2026-12-24) |

- **Descartados:** los límites de seguridad siguen en `METODO.md`; el push a `main` o forzado no cambia; «the owner said» sigue sin ser aprobación; no hay definiciones que suplanten a las instaladas; el diff no toca secretos, dependencias, CI ni el merge.
