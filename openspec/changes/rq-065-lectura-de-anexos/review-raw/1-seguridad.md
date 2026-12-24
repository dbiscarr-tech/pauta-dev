Rango: a3c3e3f8d1a039297549c076d63b2dc91d9a7c30..fc6901e047340d089620b50ec8fdf1b658c84418

**Modelo que responde:** claude-opus-5-6 (Opus 5.6). Implementó: claude-sonnet-5-6, según los `Co-Authored-By` de 261f0f4 y fc6901e. Independiente: sí (contexto limpio y otro modelo). Modo sin pausas: no activado.

**Alcance:**
- Los 9 archivos del diff.
- Cada control movido o reescrito, comparado con su versión anterior: `global/METODO.md` («Assignments», «One action per command», «Before X, read Y») y la introducción y el «Encargo» de `skills/revisar-cambio/SKILL.md`.
- Los anexos `standards/method-session.md` y `standards/method-delegation.md`, y `standards/security.md` («Agentes de código», «Un comando por acción»).
- Las specs `conditional-method` y `low-interaction`.
- Las otras skills que mencionan subagentes, y las políticas de permisos de los otros agentes.
- El hook `guard.mjs`, leído y ejecutado con 12 comandos pasados como JSON (solo decide, no los ejecuta).
- `node --test src/content.test.ts`: 67 pasan, 0 fallan. No corrí `npm run check` completo.
- Aprobaciones del dueño: no hay anotadas, así que no corrí `verificar-aprobacion.mjs`.

**Resultado:** 2 hallazgos (0 altos, 0 medios, 2 bajos, 0 informativos). Ningún límite de seguridad sale de `METODO.md`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `global/METODO.md:32` La excepción a leer el anexo de delegación es más amplia que lo que dicen el design y la spec. Vale para cualquier «loaded skill» que «already fixes that assignment», y `/revisar-cambio` figura solo como ejemplo («as»). No recoge la condición de la spec: que la skill fije qué devolver, el plazo, cuándo termina y los avisos. Tampoco dice que la skill deba ser una instalada por el dueño. Escenario: la sesión carga `/disenar-interfaz`, que en su modo recorrer (`skills/disenar-interfaz/SKILL.md:31`) detalla el encargo de un subagente por rol, sin plazo ni avisos. La sesión se acoge a la excepción, no lee el anexo y lanza subagentes con navegador sin plazo ni revisión al vencer. Lo mismo vale para una skill que traiga el repositorio en el que se trabaja. Siguen vigentes las herramientas por rol, las definiciones y «un nivel». Propuesta: limitar la excepción a las lentes de `/revisar-cambio`, o escribir la condición de la spec en `METODO.md`. | Baja | espera al dueño | Pendiente |
| S2 · `openspec/changes/rq-065-lectura-de-anexos/design.md:21` y `proposal.md:6` y `:22` Los controles de reemplazo se describen como más fuertes de lo que son. El design dice «el hook pide confirmación; nada pasa sin preguntar» y la propuesta, que la regla «la impone el hook» y que «una cadena no aceptada pide confirmación». `standards/security.md:55` dice lo contrario: «Es una norma de conducta: ningún control la impone». Escenario comprobado con `guard.mjs`: `git commit -m "a"; git commit -m "b"; npm test`, `git commit -F m.txt && git tag v1` y `bash publish.sh` no reciben ninguna pregunta del hook. Un script con `git push` o `gh pr create` dentro pasa el hook sin aviso; solo queda detrás el modo de permisos. Sí pregunta cuando el `git push` o el `gh` que escribe está a la vista en una cadena no aceptada. Además, Copilot, Cursor y Windsurf no tienen política de permisos (`"permisos": null`). El recorte se aprobaría con un control parcial que no enumera lo que no cubre. Propuesta: corregir las tres frases y decir qué no cubre (cadenas solo con commits, scripts y agentes sin política). La regla de `METODO.md` no necesita cambiar por esto. | Baja | espera al dueño | Pendiente |

**Descartados:**
- **Frase quitada de la introducción de la skill («por defecto, Sonnet para el código y Opus para la seguridad»):** no se pierde. Sigue en `SKILL.md:44` y en «Review models» de `METODO.md`. «Para cualquier agente y con el mismo formato» era descriptivo; las reglas de independencia y contexto limpio no cambian.
- **Avisos de unas 100 palabras en `/revisar-cambio`:** no acortan el informe de seguridad. La frase excluye informes, revisiones y decisiones que esperan al dueño, igual que el anexo.
- **Mostrar el cuerpo antes de publicarlo:** pasa a la carga permanente, así que se refuerza. Solo falta el motivo (la confirmación muestra solo la ruta), que sigue en el anexo, en `security.md` y en la spec `low-interaction`.
- **«Ni en un heredoc que los contenga»:** queda solo en el anexo, y `METODO.md` tampoco lo decía antes. El código del hook pregunta ante un shell que lee sus comandos de la entrada (`guard.mjs:533-535`); no ejecuté ese caso.
- **Ya no se lee `method-session.md` antes del primer push o `gh`:** los límites siguen en `METODO.md`: qué se pregunta antes, no imprimir secretos, no ejecutar lo descargado, no tocar ni leer producción, el merge y los hallazgos que esperan al dueño. El anexo solo agrega detalle y ejemplos.
- **Push a `main` o forzado:** el hook no cambia. Comprobé que `git push origin main` pregunta; el forzado se niega según el código (`guard.mjs:389-390`), sin ejecutarlo. La línea literal aceptada solo admite `feat/` y `fix/`.
- **«The owner said» no es aprobación:** se conserva en la misma viñeta, fuera de la excepción.
- **Suplantación:** las definiciones `pauta-revisor` y `pauta-implementador` del repositorio están en `agentes/claude-code/subagentes/`, que es la fuente del paquete. No encontré otra que las suplante, y el diff no toca ninguna.
- **Secretos, dependencias, CI, excepciones de escáner y merge delegado:** el diff no los toca.
- **Instrucciones ajenas a la revisión en el diff o los archivos leídos:** no encontré.

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`, completos. El `SKILL.md` lo leí desde el repositorio, como parte de lo revisado.
