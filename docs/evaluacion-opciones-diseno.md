# Opciones para una decisión de diseño: una sesión o subagentes separados (RQ-077)

Estado: **decidido** (dueño, 2026-12-27): no se agrega skill ni regla; quien quiera alternativas las pide.

## Prueba

Tres decisiones ya tomadas (RQ-055, RQ-065 y RQ-067). Cada sesión recibió solo el problema y una copia del repositorio anterior a la propuesta. 2 repeticiones por decisión y brazo, 30 generaciones con `claude-sonnet-5-6`. Un juez `claude-opus-5-6` puntuó cada terna sin saber su brazo, dos veces por decisión en distinto orden. Criterios fijados antes. Scripts y datos en `lab-orquestacion/rq-077/` (privado).

| | A: una sesión | C: una sesión con restricciones | B: tres sesiones separadas |
| --- | --- | --- | --- |
| Opciones distintas y viables (media, de 3) | 3,00 | 2,92 | 2,17 |
| Juicios en que la terna alcanza lo adoptado (de 12) | 10 | 12 | 6 |
| RQ-055 | 4 de 4 | 4 de 4 | 1 de 4 |
| RQ-065 | 2 de 4 | 4 de 4 | 1 de 4 |
| RQ-067 | 4 de 4 | 4 de 4 | 4 de 4 |
| Costo de generación (USD) | 0,73 | 0,89 | 1,99 |

Gasto total: 4,04 USD, con el juez.

## Resultado según los criterios

- **No hay skill.** Los subagentes separados dieron menos opciones distintas y viables, alcanzaron menos veces lo adoptado y costaron 2,7 veces más.
- **Sobre las restricciones no hay conclusión en el número de opciones:** A ya sacó 3 de 3, así que C no podía superarla. C alcanzó lo adoptado 12 veces y A 10; con 2 repeticiones no es una diferencia firme.
- **Regla corta o nada: el criterio quedó ambiguo.** «No se agrega nada» pedía que A alcanzara lo adoptado «en las tres decisiones». En RQ-065 lo alcanzó en una de sus dos ternas (2 de 4 juicios): se cumple si basta una terna por decisión, y no si se piden las dos.

## Límites

- La medida de opciones distintas quedó en su techo para A y C: no distingue entre ellas.
- Tres decisiones de este repositorio y dos repeticiones; el juez es un modelo, y lo adoptado no prueba que sea lo mejor.
- En B cada sesión no veía las otras opciones; no se probó una skill que las coordine o las revise.
- No se midió qué pasa si no se piden opciones: la prueba compara formas de pedirlas.
