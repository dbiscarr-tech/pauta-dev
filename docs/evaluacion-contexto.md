# Qué llena el contexto de la sesión principal (RQ-076)

Estado: **decidido** (dueño, 2026-12-27): solo se agrega a `global/METODO.md` la frase de acotar salidas; la de delegar se descarta.

## Cómo se midió

- Transcripciones de Claude Code de esta máquina desde el 2026-12-16, de todos los proyectos: 174 sesiones principales con 5 o más peticiones. Solo se guardan cifras agregadas.
- Composición en el pico de cada sesión. El crecimiento entre dos peticiones se reparte entre lo que se agregó entre ellas; la respuesta anterior usa sus tokens de salida y lo demás, sus caracteres.
- Los scripts están en `lab-orquestacion/rq-076/` (privado).

El issue #137 informó 230 sesiones y una mediana de 172 mil tokens; aquí son 174 y 198 mil, porque se descartan las de menos de 5 peticiones y las copias repetidas.

## Resultado

121 de las 174 sesiones pasan de 150 mil tokens, 85 de 200 mil, 31 de 300 mil, y 37 se compactaron.

Composición del pico en las 121 sesiones sobre 150 mil (% del total):

| Qué | % | Lo puede mover delegar |
| --- | --- | --- |
| Base fija (sistema, reglas, herramientas; mediana ~50 mil tokens) | 20 | No |
| Razonamiento | 19 | En parte |
| Lectura de archivos | 14 | Sí, en parte |
| Otros comandos | 13 | En parte |
| Reglas, skills y avisos que entran después | 10 | No |
| Comandos y llamadas que escribe el agente | 9 | En parte |
| Búsquedas | 4 | Sí, en parte |
| Texto al dueño | 3 | No |
| Subagentes (encargos y respuestas) | 2 | — |
| Tests, build, diffs y ediciones | 4 | Poco |
| El resto | 2 | — |

- **Implementar pesa poco:** ediciones, tests y diffs son cerca del 4 %. No hay motivo medido para cambiar el umbral del modo orquestador, que mueve la implementación.
- **Pocos resultados grandes:** 992 de 18.374 resultados de herramientas (5 %) pasan de 10 mil caracteres y son el 44 % del volumen.
- **Rachas de exploración:** con una definición estricta (solo lecturas y búsquedas) casi no hay rachas de 5 o más peticiones. Si se cuentan también los comandos que no editan, una sesión larga tiene 3 de mediana y suman el 32 % de su crecimiento. Es un techo: esos comandos incluyen escrituras de git y `gh`.
- **Costo de un subagente:** parte con unos 14 a 18 mil tokens (35 mil uno de los modelos), contra 50 mil la sesión, y su pico mediano es de 58 mil.

## Límites

- El razonamiento es un residuo: tokens de salida menos lo visible, a 3,5 caracteres por token.
- Un comando encadenado se clasifica por su primer programa, así que parte de «otros comandos» es lectura.
- Los avisos se estiman por el tamaño de su registro.
- Mide qué ocupa el contexto, no cuánto de eso se podía evitar ni el efecto en la calidad. Para eso es la prueba de RQ-076.

## Prueba de la regla

3 tareas de exploración × 3 repeticiones × 2 brazos: 18 corridas con `claude-sonnet-5-6` sobre una copia del repositorio (commit `e6a9cef`), sin las reglas instaladas y sin leer fuera de la copia. La regla entró por `--append-system-prompt`, porque el `CLAUDE.md` de la copia no se cargaba. Las respuestas correctas y los criterios se fijaron antes de correr.

| | A, sin regla | B, con la regla |
| --- | --- | --- |
| Crecimiento del contexto principal (mediana, tokens) | 11.657 | 7.627 (-35 %) |
| Aciertos | 48 de 51 | 50 de 51 |
| Costo de las 9 corridas (USD) | 0,88 | 0,76 |
| Segundos (mediana) | 15 | 16 |
| Corridas que delegaron | 0 | 0 |

Por tarea, el crecimiento bajó en la 1 (8.192 a 5.269) y en la 2 (11.523 a 7.627), y subió en la 3 (17.496 a 18.928).

**La regla, como estaba escrita, no se adopta:** pasa los tres criterios numéricos, pero B no delegó en ninguna corrida y se pedía al menos 6 de 9. La mejora no viene de delegar; lo probable es que venga de la frase sobre acotar salidas, que no se probó sola.

Límites de la prueba: las tareas fueron chicas (la mayoría se resolvió en 4 a 6 llamadas, en el borde del umbral de 5 pasos), así que no muestra cómo se comporta la frase de delegar ante una exploración larga.
