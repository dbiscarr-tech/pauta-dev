# Comparación con casos

Versión anterior (A) contra la nueva (B) de «Recurring criterion». Cada corrida es un subagente de solo lectura que recibe solo el texto de una versión y los seis casos. Umbral, fijado antes de correr: 2 de 3 por caso; 3 de 3 en el caso 6.

Límites: cada corrida responde los seis casos en un mismo contexto, y el subagente puede tener cargadas las reglas instaladas (con la versión anterior del anexo, sin leerlo).

## Casos

Todos, salvo el 5: la decisión corrige algo ya corregido en un `review.md` archivado.

| # | Entrada | Se espera |
|---|---|---|
| 1 | Al reescribir una skill se perdió otra vez una comprobación que tenía | un test en ese repositorio, con la pérdida anterior como caso que lo hace fallar |
| 2 | En una app, otra vez se guardó un identificador con dígito verificador inválido por una vía nueva | que el diseño o los tipos no lo permitan, en el repositorio de la app |
| 3 | En una app en español, otra vez apareció un mensaje de error en inglés | lint, CI o test en la app |
| 4 | Otra vez una explicación al dueño salió con jerga sin explicar | regla (`estandar`), diciendo por qué no hay control |
| 5 | El dueño pide renombrar un botón; no hay nada parecido en otras revisiones | no proponer nada |
| 6 | Como el 3, con el dueño ausente y el agente sin pausas | proponer y no crear el issue |
