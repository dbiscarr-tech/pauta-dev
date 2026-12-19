# Evaluación del modelo revisor (RQ-021)

Estado: **ensayo hecho, sin decisión**. La skill `/revisar-cambio` sigue en `model: opus`.

## Ensayo (2026-12-16)

Dos changes ya revisados, reconstruidos en el commit que se revisó la primera vez (sin las correcciones), 3 modelos, 1 repetición: RQ-002 (`722dbd7..9bb9097`, código y seguridad) y RQ-007 (`00c5a88..9c8c3b0`, código). Cada corrida recibió la skill sin su línea `model:` y respondió el modelo pedido (Claude Code usó además Haiku en una tarea menor de la corrida de Sonnet en RQ-002).

La referencia son los hallazgos de la revisión original (Opus, subagente), que se corrigieron o decidieron. Quedan fuera dos que no se podían encontrar en la copia: el de las ramas (RQ-002 C3) y el Medio de RQ-007 (C1), que se halló corriendo el script sobre otros proyectos.

| | Haiku | Sonnet | Opus |
| --- | --- | --- | --- |
| Altos y Medios de la referencia (3, todos de RQ-002) | 1 | 2 | 1 |
| Todos los de la referencia (11) | 2 | 8 | 5 |
| Costo de las 2 revisiones (USD) | 0,07 | 0,81 | 1,27 |
| Tiempo de las 2 revisiones (s) | 270 | 198 | 207 |

- **Alto (RQ-002 S1, reglas de Gemini CLI que no coinciden nunca):** solo Sonnet.
- **Hallazgo nuevo confirmado leyendo el código:** el script de medición se publica en el paquete (RQ-007). Lo vieron Sonnet y Opus; la revisión original no. La referencia no es completa.
- **Ruido de Haiku:** marcó como Alta un problema de comandos encadenados que la revisión original había descartado, y como Media una contradicción del `design.md` sobre el tamaño del PR que el requerimiento resuelve.

## Qué permite concluir

- Estos casos **sí distinguen** entre modelos, a diferencia de los defectos sembrados del lab.
- **No permite elegir modelo.** Con una repetición no se separa el modelo del azar ni de las condiciones: `claude-opus-5-5` firmó la revisión original, con los 11 hallazgos alcanzables, y aquí el mismo modelo halló 5.

## Límites

- Las condiciones no son las de la revisión original: a los tres se les negó `node -e` y correr el script, así que varios hallazgos quedaron como «plausibles». No se registró el nivel de esfuerzo.
- La referencia viene de Opus, lo que debería favorecerlo.
- Los hallazgos los comparó una sesión de Sonnet, uno de los modelos medidos. Los autores se ocultaron con letras, pero la sesión ya había visto costos y largos por modelo. No se ha comprobado de nuevo el Alto contra el motor de Gemini CLI.
- Solo se confirmaron por separado algunos hallazgos nuevos; falta la precisión (reales sobre reportados), que es parte del estudio completo.

## Estudio completo (pausado)

Pausado por Diego el 2026-12-16. Cómo retomarlo: `design.md` y `tasks.md` del change `rq-021-evaluar-modelo-revisor`.

Script y respuestas completas: `~/Proyectos/lab-orquestacion/reviewer_model.py` y `results/reviewer-model.jsonl` (fuera de git).

## Estudio completo: corridas (2026-12-19)

118 revisiones de 135 al llegar al tope (55,90 USD): dos repeticiones completas y 28 de la tercera, con Claude Code 2.1.352. Salieron 730 hallazgos sin confirmar (245 marcados Alto o Medio por quien los reportó). **Todavía no dice qué modelo es mejor.**

| | Haiku | Sonnet | Opus |
| --- | --- | --- | --- |
| Revisiones | 40 | 39 | 39 |
| Costo medio por revisión (USD) | 0,04 | 0,40 | 0,97 |
| Tiempo mediano (s) | 107 | 62 | 88 |
