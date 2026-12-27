Rango: e6a9cef939aa2d962bded8f40fb5226a26ac3785..474ca62fe23fad567a877fe488facc914c960d85
Modelo que responde: `claude-sonnet-5-6`

## Revisión de código

- **Quién:** agente revisor, lente de código (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `e6a9cef...474ca62`.
- **Independiente:** sí (contexto limpio).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los tres commits del rango.
- **Alcance:** los 9 archivos del diff. Cada texto quitado o reescrito de `global/METODO.md` contra la base, sus usos y tests, las specs `conditional-method` y `bounded-output`, y la coherencia de `docs/evaluacion-contexto.md` con el design, la propuesta y los datos de la prueba.
- **Anexos leídos:** `criterios-codigo.md` y `plantilla-review.md` (de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`), y `/Users/DiegoBiscar/.claude-personal/standards/method-change-types.md`.
- **Resultado:** 4 hallazgos (0 altos, 0 medios, 1 bajo, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `/Users/DiegoBiscar/Proyectos/pauta-dev/global/METODO.md` (viñeta «Large output», en «Workflow»): la regla pide acotar toda salida que se espera grande en vez de imprimirla entera, sin excepción para lo que hay que leer completo. Escenario: un revisor de `/revisar-cambio` va a correr `git diff` de miles de líneas y, cumpliendo la regla, usa `head` (el «limit» que ella nombra); el resto del diff queda sin revisar. No observé que un agente lo haga: es lo que el texto permite. La prueba de RQ-076 no tuvo tareas de revisión. Hay que elegir si la regla lleva excepción, por ejemplo leer por partes lo que se revisa; `METODO.md` tiene 2 bytes libres. | Baja | espera al dueño | Pendiente |
| C2 · `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-076-delegar-por-contexto/design.md:8`: dice que el brazo B lleva el texto en su `CLAUDE.md`, pero la prueba lo pasó por `--append-system-prompt` (`correr.py` y `docs/evaluacion-contexto.md`, «Prueba de la regla»). Escenario: al archivar el change, quien repita la prueba según el design usa `CLAUDE.md`, que la evaluación dice que no se cargaba, y el brazo B queda sin la regla. | Info | delegable | Pendiente |
| C3 · `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-076-delegar-por-contexto/tasks.md:8` y `:13`: la 2.2 sigue sin marcar y dice «falta la decisión del dueño», cuando `design.md` («Resultado y decisión del dueño») y la evaluación ya la registran y la sección 3 está hecha. La 3.2 anota 16.381 bytes y el archivo tiene 16.382. Escenario: otra sesión retoma desde `tasks.md` y vuelve a pedir la decisión. | Info | delegable | Pendiente |
| C4 · `/Users/DiegoBiscar/Proyectos/pauta-dev/docs/evaluacion-contexto.md:9`: remite a los scripts en `lab-orquestacion/rq-076/`, y en ese repositorio la carpeta está sin seguimiento (`git status --short` da `?? rq-076/`). Escenario: se limpia el árbol o se clona en otra máquina, y las cifras y la prueba quedan sin scripts ni datos crudos. La corrección es versionarlos en ese repositorio. | Info | delegable | Pendiente |

- **Hecho del que depende:** la frase cabe en `METODO.md` sin pasar de 16 384 bytes (spec `conditional-method`) y los tests de anclas siguen pasando con los textos recortados. Comprobado con `npm run check`: 400 tests, 0 fallos, build incluido, y el árbol quedó limpio. Con `wc -c` sobre `git show <commit>:global/METODO.md`: 16 384 en la base y 16 382 en la cabeza.
- **Previos:** ninguno.
- **Descartados:**
  - «(how to write it, deadlines, notices and parallel work)»: la condición de lectura («before writing one») sigue igual, y el anexo `method-delegation.md` conserva esas cuatro materias. No se pierde ningún control.
  - «(other method annexes are named where they apply)»: los anexos `method-*.md` siguen nombrados con su ruta donde aplican. Solo se quita una aclaración.
  - «resume the change from the repository» pasa a «resume from the repository»: la obligación de marcar con evidencia y commitear no cambia.
  - Ningún test ni spec de los buscados depende de los tres textos quitados.
  - Cifras de la prueba: ejecuté `analizar.py` sobre los resultados guardados (no `correr.py`). Coinciden las medianas (11 657 y 7 627), los aciertos (48 y 50 de 51), los costos (0,88 y 0,76), los segundos (15 y 16), las delegaciones (0) y las medianas por tarea.
  - La tabla de composición suma 100 %, y el «cerca de un tercio» de la propuesta cuadra (14 + 13 + 4).
  - Los criterios de la prueba están en `design.md` desde `06eb93d`, antes del commit de resultados.
  - 172 mil (fila de `REQUIREMENTS.md` e issue) frente a 198 mil: la evaluación explica la diferencia.
  - Las cifras de las sesiones pasadas (174, 121, porcentajes, bases de subagentes) no las recalculé: exige leer las transcripciones privadas. Quedan sin probar.
  - Las tareas de cierre sin marcar no cuentan, porque el requisito sigue en curso.

No encontré en el diff ni en lo leído instrucciones ajenas a la revisión.
