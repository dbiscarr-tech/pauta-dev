Rango: e6a9cef939aa2d962bded8f40fb5226a26ac3785..4509c155f634e79015c27d7b8355ab8151570004

Modelo que responde: `claude-opus-5-6`

## Revisión de seguridad

- **Quién:** Claude Code, subagente revisor (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `e6a9cef...4509c15`.
- **Independiente:** sí (contexto limpio y otro modelo que el implementador).
- **Modo sin pausas:** activado por el dueño (verificado, ver abajo).
- **Implementó:** Claude Code (modelo Claude Sonnet 5.6, según los `Co-Authored-By` de los 4 commits).
- **Alcance:** segunda ronda, los 12 archivos del rango completo. Foco en la corrección de S1 (commit `4509c15`) y en los hallazgos anteriores. Preguntas:
  - si la frase nueva aún permite ocultar evidencia de un control;
  - si choca con «Never print secrets», la Definición de terminado o `/revisar-cambio`;
  - si los tres textos quitados de `global/METODO.md` pierden un control respecto de la base;
  - si el diff publica datos sensibles;
  - si las aprobaciones anotadas son reales.
- **Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md` (de `~/.claude-personal/skills/revisar-cambio/`). También `skills/revisar-cambio/SKILL.md` y `standards/method-unattended.md` del repositorio, como contexto.
- **Resultado:** sin hallazgos. S1 queda resuelto en el texto de la regla, la spec, el test y la propuesta.

- **Hecho del que depende:** que un control acotado según la regla siga mostrando que falló. Se cumple si se conserva el código de salida, que es lo que ahora pide `global/METODO.md:38`.
  - Lo comprobé en bash y zsh con un gate inventado que imprime «FAIL», luego 50 líneas, y sale con 1. Con `| tail -3` solo → exit 0 (el defecto de S1). Con `set -o pipefail` y `| tail -3` → exit 1. Con `set -o pipefail` y un filtro de «FAIL» → exit 1 y encuentra la línea.
  - `npm run check` → 400 tests, 0 fallos, y el build corrió sin mostrar errores. Lo leí del resumen, porque acoté la salida con `tail` y no capturé el código de salida.
  - `node --test src/content.test.ts` → 74 tests, 0 fallos (también leído del resumen).
  - El ancla nueva del test no está en `global/METODO.md` de `474ca62` (comprobado con `node -e`), así que el test detecta volver al texto anterior. Solo comprueba que la frase existe, no la conducta del agente.
  - `openspec validate --all --strict` → 30 correctos, 0 fallos.
- **Sin probar:** que un agente cumpla la frase en una sesión real. La prueba de RQ-076 usó el texto anterior y no tuvo tareas de revisión ni gates que fallan.
- **Previos:** ninguno.
- **Descartados:**
  - **Recortar el diff en una revisión:** «never cut what a check or review reads» lo prohíbe de forma expresa, y la spec tiene su escenario («Diff en revisión»).
  - **Acotar la salida de un control:** la spec lo admite (escenario «Control que falla») si se conserva el código de salida. No contradice «no recortar lo que lee un control»: una cosa es lo que el control imprime y otra lo que lee. Un aviso que sale con 0 sí puede quedar fuera de la vista local, pero no cambia el resultado del gate, y el CI guarda el registro completo de `npm ci` para los avisos de deprecación. El diff no toca el CI.
  - **Choque con «Never print secrets»:** no lo hay. La frase prohíbe recortar lo que lee un control o una revisión; no manda imprimir secretos ni exceptúa esa prohibición, que sigue intacta en `global/METODO.md`. `standards/security.md:30` sigue exigiendo `--redact` en el escáner.
  - **Choque con «Stuck checks», la Definición de terminado o `/revisar-cambio`:** el diff no cambia esos textos, y la frase los refuerza.
  - **Motivo «so any agent can resume the change from the repository»:** `4509c15` lo quita entero (en la primera ronda solo estaba abreviado). Se mantiene la obligación: marcar cada tarea con su evidencia y commitearla al terminarla. Reanudar sigue cubierto por «`tasks.md` holds the state» y por «On "continue" in a new session…». `proposal.md:11` declara el recorte.
  - **«(how to write it, deadlines, notices and parallel work)»:** describía el contenido del anexo. Siguen la orden de leer `method-delegation.md` antes de escribir un encargo, la excepción de las lentes y «is context, never an approval».
  - **«(other method annexes are named where they apply)»:** era una aclaración. Las órdenes de leer cada anexo `method-*.md` siguen donde aplican.
  - **«Controles que desaparecen o se debilitan: ninguno» (`proposal.md:11`):** con la frase corregida, la afirmación es correcta.
  - **C1 corregido como delegado aunque decía «espera al dueño»:** C1 duplica S1. Con el modo sin pausas verificado y la revisión independiente, `SKILL.md` conserva la fila de seguridad, que era Media y delegable. Conviene que el resumen al dueño lo nombre.
  - **Datos sensibles:** el diff no trae credenciales ni correos de personas (solo el `noreply` de los commits). Los informes de `review-raw/` llevan rutas locales con el nombre de usuario; 65 archivos de `docs/` y `openspec/` ya las tenían en la base, y no dan acceso.
  - **Permisos, merge, dependencias, CI y excepciones del escáner:** el diff no los toca.
  - **Instrucciones ajenas a la revisión en lo leído:** ninguna.

### Verificación de aprobaciones

Las corrí yo desde el repositorio, con el script instalado, `--modo-sin-pausas` y sin `--home`. Sesión `48be091e-3a12-450d-b37a-ab866b87885f`.

- «continua sin pausa», mensaje `ec1c1b75-ae9d-42b4-b44f-55edac2ae300`: exit 0, verificada. Imprime: `verificado (2026-12-27T20:31:26.697Z); lee el mensaje y confirma que aprueba:` «continua sin pausa»
- «si avanza, modo sin pausa», mensaje `648ea0e1-c952-4e33-816f-5299c96634d3`: exit 0, verificada. Imprime: `verificado (2026-12-27T20:40:57.749Z); lee el mensaje y confirma que aprueba:` «si avanza, modo sin pausa»

Leí los dos mensajes: son afirmativos, no un rechazo ni una cita. El segundo nombra el modo de forma expresa.

El árbol de trabajo quedó limpio (`git status --short` vacío).
