# Evaluación del modelo revisor (RQ-021)

Estado: **estudio hecho y decidido** (Diego, 2026-12-19): Sonnet revisa el código y Opus queda para seguridad. Aplicado en RQ-027: `/revisar-cambio` pide el modelo de cada lente al lanzar su subagente («Review models» de `global/METODO.md`).

## Pregunta y regla de decisión

¿Debe `/revisar-cambio` seguir fijando Opus como revisor? La regla se fijó antes de correr: Opus se mantiene si confirma al menos 15 % más de hallazgos Altos y Medios que Sonnet; si no, Sonnet revisa y Opus queda para seguridad. Haiku entra para código chico y documentación solo si halla todos los Altos y Medios de esos casos.

## Cómo se hizo el estudio completo

- **Casos:** 12 changes con hallazgos (RQ-001, 002, 003, 006, 007, 009, 010, 011, 013, 015, 017 y 020), reconstruidos en el commit que se revisó la primera vez, y 3 ya corregidos (RQ-005, 014 y 022). De cada copia se quitó el historial posterior, el remoto y el `review.md` del change.
- **Corridas:** cada modelo recibió la skill del mismo commit, sin su línea `model:`, con esfuerzo `medium`, sin subagentes y con un tope de 3 USD por revisión.
- **Aislamiento:** sandbox de Claude Code. Antes de correr se comprobó que dentro no se alcanzan el Llavero, el token de GitHub, las claves SSH, las transcripciones, el repositorio original ni la red externa (salvo el registro de npm para los comandos).
- **Juicio:** los hallazgos marcados Alto o Medio se juntaron por caso, sin autor, costo ni tiempo. El juez los confirmó con pruebas o citando líneas, les puso severidad y agrupó los que describen el mismo defecto. Cada defecto cuenta una vez por modelo.
- **Incidentes:** el límite de uso de 5 horas cortó las corridas varias veces (se retomó sin repetir las hechas); una actualización rota de Claude Code obligó a apuntar al binario de la misma versión; Fable, el juez previsto, pedía créditos de uso.
- **Costo en USD que informa Claude Code:** ensayo 2,15; corridas 55,90; juez unos 8,5.

Scripts, respuestas completas y veredictos: repositorio privado `lab-orquestacion` (ver su README).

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

## Qué permitía concluir el ensayo

- Estos casos **sí distinguen** entre modelos, a diferencia de los defectos sembrados del lab.
- **No permite elegir modelo.** Con una repetición no se separa el modelo del azar ni de las condiciones: `claude-opus-5-5` firmó la revisión original, con los 11 hallazgos alcanzables, y aquí el mismo modelo halló 5.

## Límites del ensayo

- Las condiciones no son las de la revisión original: a los tres se les negó `node -e` y correr el script, así que varios hallazgos quedaron como «plausibles». No se registró el nivel de esfuerzo.
- La referencia viene de Opus, lo que debería favorecerlo.
- Los hallazgos los comparó una sesión de Sonnet, uno de los modelos medidos. Los autores se ocultaron con letras, pero la sesión ya había visto costos y largos por modelo. No se ha comprobado de nuevo el Alto contra el motor de Gemini CLI.
- Solo se confirmaron por separado algunos hallazgos nuevos; falta la precisión (reales sobre reportados), que es parte del estudio completo.

## Estudio completo: corridas (2026-12-19)

118 revisiones de 135 al llegar al tope (55,90 USD): dos repeticiones completas y 28 de la tercera, con Claude Code 2.1.352. Salieron 730 hallazgos sin confirmar (245 marcados Alto o Medio por quien los reportó). **Todavía no dice qué modelo es mejor.**

| | Haiku | Sonnet | Opus |
| --- | --- | --- | --- |
| Revisiones | 40 | 39 | 39 |
| Costo medio por revisión (USD) | 0,04 | 0,40 | 0,97 |
| Tiempo mediano (s) | 107 | 62 | 88 |

## Estudio completo: hallazgos confirmados (2026-12-19)

Juez: Opus (Fable necesitaba créditos de uso y no había; decisión de Diego), a ciegas, sobre los 245 hallazgos marcados Alto o Medio. Confirmó 230, rechazó 11 y dejó 4 dudosos (los 4 de Haiku). Sonnet como segundo juez en RQ-009 coincidió en 16 de 16. Costo del juez: unos 8,5 USD.

Defectos distintos Altos o Medios confirmados (53 en total):

| | Haiku | Sonnet | Opus |
| --- | --- | --- | --- |
| Por repetición (1 y 2) | 9 y 7 | 33 y 27 | 32 y 35 |
| Unión de las dos repeticiones | 11 | 38 | 40 |
| Precisión (confirmados sobre juzgados) | 69 % | 99 % | 100 % |

Entre Sonnet y Opus: 29 en común, 9 solo de Sonnet y 11 solo de Opus. El único Alto lo hallaron los dos.

**Según la regla fijada antes de correr:** Opus no llega a confirmar 15 % más que Sonnet (+12 % en el promedio por repetición, +5 % en la unión), así que Sonnet pasaría a ser el revisor y Opus quedaría para seguridad. Haiku no entra: no halla todos los Altos y Medios.

**Límites:** el juez es uno de los modelos medidos y confirmó el 94 %; el segundo juez solo vio un caso. No se juzgó lo que los revisores marcaron Bajo o Info, así que un defecto hallado con severidad baja no cuenta. El +12 % por repetición está cerca del umbral y las dos repeticiones se cruzan (en la primera Sonnet halló uno más). No se midió la clasificación «delegable / espera al dueño».

## Por modelo implementador (análisis posterior, RQ-027)

Hecho después del estudio y sin regla fijada antes, sobre los mismos hallazgos ya juzgados. Responde si Sonnet revisa peor el código que implementó Sonnet. El implementador de cada caso sale de los `Co-Authored-By` de los commits del rango revisado.

Defectos distintos Altos o Medios confirmados:

| Casos | Repetición 1 (Sonnet / Opus) | Repetición 2 | Unión de ambas |
| --- | --- | --- | --- |
| 10 changes que implementó Sonnet (RQ-002, 003, 006, 007, 009, 010, 011, 013, 015 y 020) | 25 / 23 | 19 / 25 | 30 / 29 |
| RQ-001, que implementó Opus | 3 / 4 | 3 / 5 | 3 / 6 |

En la unión de los 10 changes hay 21 en común, 9 solo de Sonnet y 8 solo de Opus.

**Lectura:** en el código que escribió Sonnet no se ve que Sonnet halle menos que Opus. Por eso Diego decidió (2026-12-19) que para la revisión de código basta el contexto limpio. La seguridad no entró en esa decisión.

**Límites:** es un análisis posterior; las dos repeticiones se cruzan (en la segunda Opus halla 6 más); el juez es Opus; en RQ-013 uno de sus 5 commits es de Opus. Quedan fuera de la tabla RQ-017 (implementado en parte por Haiku; ninguno de los dos halló Altos ni Medios) y los 3 casos ya corregidos (5 y 5). El grupo de un solo caso implementado por Opus no permite concluir nada sobre Opus.
