# Piloto: recorrer la aplicación completa (RQ-019)

Hecho el 2026-12-17 en una app web propia que ya había aplicado la regla de navegación de `standards/ui.md` y revisado varias pantallas. Va anónima: este repositorio es público.

## Cómo se hizo

- Copia local de la rama principal, con su base de demostración aislada; el repositorio de la app no se tocó.
- Dos agentes (Sonnet), sin acceso al código, con un rol y 5 tareas en lenguaje del usuario cada uno, manejando un navegador que cuenta clics (escritorio, 1440 × 900).
- Un barrido de las rutas enlazadas de cada rol: alto de cada pantalla y desborde en teléfono (390 px).

## Resultados

Rol operativo, contra la línea base de la primera versión de la app (misma tarea; la línea base se midió con un recorrido automatizado):

| Tarea | Clics, línea base | Clics hoy |
| --- | --- | --- |
| Saber qué tengo pendiente | 5 o más | 1 |
| Registrar una medición | 3 | 3 |
| Actualizar un avance | 3 | 2 |
| Evaluar un ítem con evidencia | 11 | 4 |
| Marcar una tarea como hecha | 2 | 2 |

Rol de dirección (sin línea base): 4 de 5 tareas logradas, con 1 a 7 clics; la quinta, preparar un informe, quedó parcial.

Barrido: 25 rutas (dirección) y 16 (operativo), ninguna con desborde en el teléfono. 4 pasan de 3 pantallas de alto en escritorio; la mayor, 8,7 (20,7 en teléfono).

## Lo que solo apareció al recorrer la app

1. Acciones de un clic que guardan y hacen desaparecer la fila sin ningún mensaje ni forma de deshacer.
2. Un resumen de pendientes que dice «estás al día» con trabajo por hacer más abajo.
3. Un botón que crea un registro antes de pedir sus datos.
4. Estados que se contradicen en la misma pantalla y entre dos pantallas.
5. Pantallas de 8 alturas sin índice visible para quien recorre.

La 1 incumple «Después de guardar», una regla que ya existía: la revisión por pantalla no la había detectado.

## Conclusión

Con las tareas ya cortas, el problema dejó de ser la cantidad de clics: está en lo que pasa después de actuar y en la coherencia entre pantallas, y eso se ve usando la app. Vale la pena recorrerla completa. El diseño previo de una app nueva (mapa, referencias y alternativas) **no se probó** en este piloto.

## Límites

- Una sola corrida por rol, sin repetición; un agente no es un usuario.
- Los dos roles compartieron la base a la vez y uno vio cambios del otro: en adelante, una base por rol o un rol después del otro.
- El navegador de la prueba truncaba el texto: la tarea del informe no permite concluir.
- No se guardaron capturas.
