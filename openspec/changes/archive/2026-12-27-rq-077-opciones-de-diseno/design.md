## Enfoque

Comparar tres formas de generar tres opciones para la misma decisión:

| Brazo | Cómo | Para qué |
| --- | --- | --- |
| A | Una sesión a la que se le piden tres opciones | Lo que se hace hoy si se pide |
| C | Una sesión a la que se le piden tres, cada una con una restricción | Saber si bastan las restricciones |
| B | Tres sesiones separadas, una restricción cada una | Lo que haría la skill |

El issue pide comparar A y B. C separa el efecto de aislar las sesiones del efecto de las restricciones.

Restricciones: el cambio más chico que resuelva; que el problema no pueda ocurrir sin depender de que alguien lea una regla; y cambiar el supuesto de partida.

### Casos

| Decisión | Código a la fecha |
| --- | --- |
| RQ-055: avisar que las reglas instaladas quedaron atrás | antes de `49814df` |
| RQ-065: anexos del método que no se leen | antes de `261f0f4` |
| RQ-067: `setup` quitó el hook sin que se viera | antes de `e4f51a9` |

Cada sesión recibe solo el problema, escrito sin la solución, y una copia del repositorio anterior a la propuesta, sin `docs/REQUIREMENTS.md`. Los problemas se escriben antes de correr.

### Corridas y juez

2 repeticiones por decisión y brazo: 30 corridas de generación con Sonnet (A 6, C 6, B 18). Un juez con Opus puntúa cada terna sin saber su brazo, en orden al azar y con el mismo formato, dos veces por decisión (6 corridas):

- **opciones distintas y viables:** de 0 a 3; dos opciones con el mismo mecanismo cuentan una;
- **alcanza lo adoptado:** si alguna opción es igual o mejor que la que se implementó.

Scripts y datos crudos en `lab-orquestacion/rq-077/`. Las copias no tienen remoto ni credenciales. Tope de gasto: 20 USD.

### Criterios, fijados antes

1. **Skill** solo si B supera a A y a C en al menos 0,5 opciones distintas y viables en promedio, en 2 de las 3 decisiones, sin quedar por debajo en «alcanza lo adoptado», y cuesta a lo más 4 veces lo que A.
2. Si no, **regla corta**. Pide las restricciones si C supera a A en 0,5 o más; si no, solo pide presentar opciones.
3. Si A ya da 2,5 o más opciones distintas y viables en promedio y alcanza lo adoptado en las tres decisiones, **no se agrega nada** y queda el informe.

`global/METODO.md` casi no tiene espacio: el lugar de una regla se propone con el resultado.

### Límites de la prueba

Tres decisiones de este repositorio y dos repeticiones: indican una dirección, no una diferencia fina. El juez es un modelo, y lo «adoptado» no prueba que sea lo mejor.

## Arquitectura

No es código de app.

## Estándares

- «Evaluación de comportamiento no determinista» (`standards/integrations.md`, en evaluación): contexto limpio y umbral fijado antes. Desviaciones, por costo: 2 repeticiones en vez de 3 y 3 casos en vez de 5 a 10.

## Resultado y decisión del dueño

No hay skill (criterio 1). El criterio 3 quedó ambiguo en RQ-065 (`docs/evaluacion-opciones-diseno.md`); el dueño decidió cerrar sin regla (2026-12-27).

## Decisiones del agente

Modo sin pausas: se eligieron las tres decisiones por ser de distinto tipo (mecanismo, conducta del agente e interacción) y se agregó el brazo C.

Aprobación: «continua con RQ-077, modo sin pausa», 2026-12-27, sesión 48be091e-3a12-450d-b37a-ab866b87885f, mensaje 8f5c5934-6461-4986-902a-f620801137b2
