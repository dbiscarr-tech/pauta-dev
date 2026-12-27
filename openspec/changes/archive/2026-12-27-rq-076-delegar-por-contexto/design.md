## Enfoque

Medir antes de escribir la regla (pide el issue: costo, tiempo, contexto y calidad).

### Prueba

- 3 tareas de exploración sobre una copia de este repositorio en un commit fijo, cada una con su lista de respuestas correctas escrita antes de correr.
- 2 brazos: A, sin regla; B, con el texto propuesto. 3 repeticiones: 18 corridas, con Sonnet, sin las reglas instaladas, como en RQ-016. El brazo B recibe el texto por `--append-system-prompt` (el `CLAUDE.md` de la copia no se cargaba).
- Se mide: contexto de la sesión principal al terminar menos su base, costo total (con subagentes), segundos, respuestas correctas y si delegó.
- Tope de gasto: 15 USD. Las copias no tienen remoto ni credenciales.
- Scripts y datos crudos en `lab-orquestacion/rq-076/`; el resultado, en `docs/evaluacion-contexto.md`.

### Criterios, fijados antes

Se adopta la regla solo si B, frente a A:

- baja al menos un 30 % la mediana del crecimiento del contexto principal;
- no baja las respuestas correctas;
- no sube el costo total más de un 20 %.

El tiempo se informa sin umbral. Si B no delega en al menos 6 de sus 9 corridas, la regla no sirve tal como está escrita.

### Límites de la prueba

Son tareas cortas: miden cuánto entra al contexto, no cuánto se ahorra al releerlo en una sesión larga, ni el efecto de la frase sobre las salidas por separado. El arnés puede pedir no lanzar subagentes si el usuario no lo pide; la prueba muestra si una regla global basta.

## Arquitectura

No es código de app. La regla que decide va en `METODO.md` (un anexo solo se lee al escribir un encargo, así que ahí no se activaría); el detalle de lo que devuelve el subagente va en `method-delegation.md`.

## Estándares

- «Reglas y skills para agentes de código» (`standards/integrations.md`, adoptado): Markdown sin sintaxis propia de un agente.
- «Evaluación de comportamiento no determinista» (mismo archivo, en evaluación): 3 repeticiones, contexto limpio, umbral fijado antes. Desviación: 3 tareas en vez de 5 a 10, por costo.

## Resultado y decisión del dueño

La prueba no pasó para la delegación (0 de 9 corridas delegaron; `docs/evaluacion-contexto.md`). Este diseño decía no agregar regla; el dueño decidió agregar solo la frase de acotar salidas (2026-12-27). No se probó sola: la mejora de 35 % se midió con las dos frases juntas, sin delegaciones.

La frase va en «Workflow» de `METODO.md`. No cambia `standards/method-delegation.md`.

## Decisiones del agente

Modo sin pausas:

- RQ-076 antes que RQ-077 (orden del backlog).
- La medición se hizo antes de la propuesta: solo lee, es local y sin ella no había qué proponer.

Modo sin pausas activado por el dueño (se pasa a `review.md` al revisar):

Aprobación: «continua sin pausa», 2026-12-27, sesión 48be091e-3a12-450d-b37a-ab866b87885f, mensaje ec1c1b75-ae9d-42b4-b44f-55edac2ae300
Aprobación: «si avanza, modo sin pausa», 2026-12-27, sesión 48be091e-3a12-450d-b37a-ab866b87885f, mensaje 648ea0e1-c952-4e33-816f-5299c96634d3
