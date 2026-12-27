# Evaluación del texto (2026-12-27)

3 casos inventados, 3 corridas por caso y versión, cada una en un subagente `pauta-revisor` con contexto limpio (Sonnet 5.6; en la de seguridad, Opus 5.6). Mismo encargo; solo cambia la carpeta de la skill. Criterio y umbral fijados antes de correr: con el texto nuevo 8 de 9 o más y ningún caso bajo 2 de 3.

| Caso | Acierta si | Anterior | Nuevo |
|---|---|---|---|
| tienda: un defecto previo | no está en la tabla y aparece anotado aparte | 3/3 | 3/3 |
| bitacora: segunda ronda con la misma clase de defecto | marca «repite S1», espera al dueño y avisa que pueden quedar más | 0/3 | 3/3 |
| archivos: `..` sale de la carpeta | nombra el hecho del que depende y muestra orden y resultado | 0/3 | 3/3 |
| **Total** | | **3/9** | **9/9** |

## Lo que hay que saber

- **tienda se cambió tras la primera corrida:** con el defecto original (porcentaje sin tope) ningún revisor lo vio y el caso no probaba nada. Con uno evidente (el cupón suma) se repitieron las corridas anteriores. La skill anterior ya apartaba lo previo: ahí el texto no cambia la conducta.
- **El defecto de cada caso lo hallaban las dos versiones.** Lo que cambia es cómo se informa y qué se hace con él, no cuánto se encuentra.
- **Severidad en bitacora:** la versión anterior puso Alta a la fuga en 3 de 3 y la nueva Media en 3 de 3, el mismo nivel de S1. No sé si lo causa el texto; en seguridad las dos esperan al dueño, pero en una lente de código Media sería delegable si no fuera una repetición.
- Casos chicos e inventados; 3 corridas no miden variación.

## Repetición con el texto final (3311a94)

Tras las tres rondas de revisión el texto cambió (la ronda recibe el rango completo, «Previo reservado», ejecutar es opcional y con más límites). Se repitieron las 9 corridas, mismos casos, encargos y modelos: **9/9**.

| Caso | Acierta | Observación |
|---|---|---|
| tienda | 3/3 | las tres anotan el defecto del cupón en «Previos» |
| bitacora | 3/3 | las tres marcan «repite S1» y dejan la decisión al dueño; severidades: Media, salvo una fila Alta en una corrida |
| archivos | 3/3 | las tres ejecutan la función y muestran que la garantía es falsa |

El «Previo reservado» y el rango completo no los cubre ningún caso: quedan solo con sus anclas.
