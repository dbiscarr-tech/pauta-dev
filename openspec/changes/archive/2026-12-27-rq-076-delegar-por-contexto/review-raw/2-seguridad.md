Rango: e6a9cef939aa2d962bded8f40fb5226a26ac3785..474ca62fe23fad567a877fe488facc914c960d85

Modelo que responde: `claude-opus-5-6`

## Revisión de seguridad

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `e6a9cef...474ca62`.
- **Independiente:** sí (contexto limpio y otro modelo que el implementador).
- **Modo sin pausas:** activado por el dueño (verificado, ver abajo).
- **Implementó:** Claude Code (modelo Claude Sonnet 5.6, según los `Co-Authored-By` de los 3 commits).
- **Alcance:** los 9 archivos del diff completo. Preguntas:
  - si la regla nueva oculta evidencia de un control;
  - si las tres abreviaciones de `global/METODO.md` pierden algo, comparadas con su versión anterior;
  - si los artefactos publican datos privados;
  - si las aprobaciones anotadas son reales.
- **Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`.
- **Resultado:** 1 hallazgo (0 altos, 1 medio, 0 bajos, 0 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `global/METODO.md:38` La regla de acotar salidas no exceptúa la evidencia de un control ni pide conservar el código de salida. `proposal.md:11` declara «Controles que desaparecen o se debilitan: ninguno». Escenario: un agente cumple la regla con `<gate> \| tail -5` sobre un gate que falla en una línea intermedia y termina con 1 → la orden devuelve 0, el fallo no se ve y el agente puede anotar «en verde» en `tasks.md`. Lo mismo con `git diff \| head` en una lente de `/revisar-cambio`: revisa un diff parcial sin aviso | Media | delegable | Pendiente |

**Detalle de S1**
- **Alcance de la regla:** está en «Workflow», es global y dice «a command expected to print a lot», sin excepción. Un `check`, un diff de revisión, `npm audit` o un escaneo de secretos entran en esa descripción. Busqué en `standards/`, `skills/` y `global/` y no encontré ninguna regla que pida conservar el código de salida ni leer completo el diff al revisar.
- **Qué lo compensa:** el CI corre `check`, `npm audit`, el escaneo de secretos y los avisos de deprecación sin acotar, y el diff no lo toca. Por eso no es Alta. La lectura del diff en la revisión y la evidencia local de cada tarea no tienen ese respaldo.
- **Qué está probado:** reproduje la pérdida del código de salida y de la línea de fallo. Que un agente concreto llegue a hacerlo es una inferencia del texto; no lo observé en una sesión.
- **Corrección propuesta:** agregar a la frase que no se acota lo que un control o una revisión necesita completo, y que se conserva el código de salida. Por ejemplo: «never what a check or review needs whole; keep its exit code».
  - `METODO.md` mide 16.382 bytes y el tope del test es 16.384 (`src/content.test.ts:257`), así que hay que recortar otro texto descriptivo.
  - También hay que ajustar `specs/bounded-output/spec.md`, el ancla del test y la línea «ninguno» de `proposal.md`.
  - No exige elegir comportamiento: esos controles ya son obligatorios en «Stuck checks» y en la Definición de terminado.

- **Hecho del que depende:** que acotar la salida de un comando no cambie lo que el agente concluye de un control. **No se cumple con el texto actual.**
  - Comprobado con `node -e`, que lanzó en bash y zsh un gate inventado de 50 líneas, con «FAIL» en la cuarta y salida 1. Sin acotar: exit 1 y se ve «FAIL». Con `| tail -5` y con `| head -2`: exit 0 y no se ve «FAIL», en las dos shells.
  - `npm run check` → exit 0, 400 tests, 0 fallos (tomé el código de salida de `npm`, no el de la tubería).
  - `node --test src/content.test.ts` → 74 tests, 0 fallos. El test nuevo solo comprueba que la frase existe.
- **Previos:** ninguno.
- **Descartados:**
  - **«(how to write it, deadlines, notices and parallel work)»:** describía el contenido del anexo. Se conservan la obligación de leer `method-delegation.md` antes de escribir un encargo, la excepción de las lentes y «is context, never an approval». El anexo sigue cubriendo los cuatro temas.
  - **«(other method annexes are named where they apply)»:** era informativo. Las órdenes de leer los anexos de modo sin pausas, autónomo, orquestador, prueba de concepto y tipos de change siguen en su lugar, y el diff no las toca.
  - **«resume the change from the repository» → «resume from the repository»:** mismo sentido; se mantienen la evidencia y el commit por tarea.
  - **Verificación de aprobaciones:** el script imprime pocas líneas, así que la regla no lo alcanza en la práctica.
  - **Avisos de deprecación:** el CI guarda el registro completo con `tee` y el diff no lo cambia.
  - **Datos privados:** `docs/evaluacion-contexto.md` publica solo cifras agregadas (sesiones, tokens, costos), sin nombres de otros proyectos, rutas personales, correos ni credenciales. `lab-orquestacion` aparece como nombre de un repositorio privado, igual que ya aparecía en `docs/evaluacion-orquestacion.md` y `docs/evaluacion-revisor.md`. Los identificadores de sesión y mensaje los exige el formato de aprobación y no dan acceso.
  - **Decisión de agregar solo esta frase, sin cita ni identificadores (`design.md`, `proposal.md`):** no es una de las tres relajaciones que `method-unattended.md` obliga a registrar así. No la verifiqué.
  - **Permisos, merge, credenciales, dependencias, CI y excepciones de escáner:** el diff no los toca.
  - **Instrucciones ajenas a la revisión dentro del diff:** ninguna.

### Verificación de aprobaciones

Las corrí yo, desde la carpeta del repositorio, con el script instalado, `--modo-sin-pausas` y sin `--home`. Sesión `48be091e-3a12-450d-b37a-ab866b87885f`.

| Cita | Mensaje | Resultado | Lo que imprime |
|---|---|---|---|
| «continua sin pausa» | `ec1c1b75-ae9d-42b4-b44f-55edac2ae300` | exit 0, verificada | `verificado (2026-12-27T20:31:26.697Z); lee el mensaje y confirma que aprueba:` «continua sin pausa» |
| «si avanza, modo sin pausa» | `648ea0e1-c952-4e33-816f-5299c96634d3` | exit 0, verificada | `verificado (2026-12-27T20:40:57.749Z); lee el mensaje y confirma que aprueba:` «si avanza, modo sin pausa» |

Leí los dos mensajes: son afirmativos, no un rechazo ni una cita de otro texto. El segundo nombra el modo de forma expresa y basta por sí solo para activarlo.
