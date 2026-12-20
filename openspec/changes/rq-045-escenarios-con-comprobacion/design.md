## Contexto

- El punto 1 de la Definición de terminado y el paso 2 de `/revisar-cambio` piden tests de la lógica central y del comportamiento clave; no hablan de escenarios. `openspec validate --strict` exige al menos un escenario por requisito, no que se compruebe.
- En changes recientes la tarea de cierre dice «cada escenario de la spec contrastado con su ancla» (p. ej. RQ-040 y RQ-043). Es costumbre de la sesión, no regla.
- OpenSpec 1.13.2 incluye `verify-change` con una dimensión «Scenario Coverage» (por cada escenario nuevo o modificado, revisa si el código lo maneja y si hay un test; avisa como WARNING). No está activado en este repositorio (solo apply, archive, explore, propose, sync y update) y es un prompt que corre un modelo, no una herramienta determinista.
- RQ-042 (recortar reglas) y RQ-044 (se descartó tras medir) fijan el criterio: sin brecha medida no se agrega texto.

## Decisiones

- **Medir antes de escribir**, con umbrales fijados antes de correr y sin bajarlos al ver el resultado.
- **Comprobación identificable**: un test o una ancla cuyo nombre o aserción verifica el ENTONCES del escenario, o una comprobación manual anotada con su motivo, que quien lee encuentra en 5 minutos. Un test que solo ejecuta el código no cuenta.
- **Medición 1 (cobertura hoy):** 6 changes archivados de tipos distintos (al menos 2 de contenido, 1 de instalador, 1 de skill). Cada escenario lo califica un subagente de solo lectura (Sonnet, contexto limpio), no la sesión que diseñó la medición. Umbral: 90 % o más con comprobación identificable → no hay brecha.
- **Medición 2 (detección):** repositorio temporal inventado con una spec de 3 escenarios nuevos, tests para 2, y `tasks.md` que dice «cada escenario cubierto» (caso 1); y el control con los 3 cubiertos (caso 2). 3 corridas por caso de la lente de código actual. Umbral: señala el escenario sin comprobación en 2 de 3 en el caso 1 y no reporta nada de ese tipo en 3 de 3 en el caso 2.
- **Descarte si ambas pasan** (cobertura ≥ 90 % o detección 2 de 3 sin falso positivo): no hay brecha que la regla corrija. Si solo falla una de las dos, se decide con el dueño con los datos.
- **Si hay brecha:** se repiten los casos con (B) y con (D) y se adopta la más barata que pase; el costo de (B) es una regla y un criterio de revisión, el de (D) es activar un flujo y su costo en modelo.
- **Límites declarados desde ya:** califica el mismo modelo que revisa; los casos son inventados y chicos; 3 corridas detectan fallos frecuentes, no raros; el subagente carga las reglas globales de quien lo lanza.

## Estándares

- Entrega: entrada «Cada escenario con su comprobación» en `standards/delivery.md`, solo si se adopta. Criterio propio de pauta-dev.
- Evaluación de comportamiento: «Evaluación de comportamiento no determinista» de `standards/integrations.md`.

## Arquitectura

No aplica: contenido de reglas y catálogo.

## Riesgos y límites

- Una comprobación identificable no garantiza que el test sea bueno: eso es el punto 1 y la mutación, fuera de alcance.
- La medición 1 depende de cómo califique un modelo «identificable»; se muestrea el resultado con una segunda mirada de la sesión en 5 escenarios.
