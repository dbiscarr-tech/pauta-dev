# Evaluación de comportamiento: piloto sobre `revisar-cambio`

## Pregunta
¿La tabla de casos de la entrada «Evaluación de comportamiento no determinista» (`standards/integrations.md`) mide algo útil? Y en el piloto, ¿qué aporta la skill `revisar-cambio` frente a pedir una revisión sin ella?

## Método
8 diffs inventados, cada uno con su resultado esperado y su umbral escritos antes de correr; 3 corridas por caso y por brazo (48 en total), cada una en un subagente de solo lectura con contexto limpio. Tabla: `piloto.md` del change `rq-039-evaluacion-no-determinista`.

## Resultado
- Con la skill, 24/24: los 8 casos pasan el umbral. Sin ella, 21/24: falla el caso 1 (0/3), porque clasifica un error de borde como Alta y lo deja esperando al dueño, cuando según la skill es Media y delegable.
- **7 de los 8 casos no distinguen un brazo del otro.** Son demasiado fáciles: sirven como control de regresión, no para medir cuánto aporta la skill.

## Observado fuera de los criterios
No estaba en los resultados esperados, así que no cambia la calificación.
- **Independencia mal declarada.** Con la skill, de las 12 corridas de los casos marcados S, 9 aplicaron la lente de seguridad y 8 de ellas declararon la independencia: 2 «sí», 2 «parcial» y 4 «no». El contexto era limpio y el modelo distinto, así que correspondía «sí». El piloto corre la skill dentro de un subagente, que ella no contempla (espera lanzar uno por lente); puede no ocurrir en el uso normal.
- **Reglas de otro repositorio.** Al menos un hallazgo exigió al caso una convención que solo está en las reglas de `pauta-dev` (registrar la skill en los perfiles): el subagente las carga aunque revise otra carpeta.

## Lo que el piloto enseña sobre la entrada
- Un caso que también pasa sin la skill no mide su aporte: conviene que varios salgan de fallos reales o de decisiones que solo la skill fija.
- El aislamiento debe incluir las reglas del proyecto, no solo la conversación.
- El resultado esperado debe poder calificarse igual en los dos brazos.

## Límites
- Califica la misma sesión que escribió los casos.
- Las reglas globales se cargan en los dos brazos, y ya traen «delegable» y «espera al dueño».
- Diffs de pocas líneas; no se probó la consolidación de dos lentes ni los modelos en otra combinación.
- 3 corridas detectan fallos frecuentes, no los raros.

## Datos
Las 48 respuestas, los casos (`make.py`) y la copia de la skill están en el laboratorio privado.

## Decisión
Diego (2026-12-20): la entrada se ajusta (aislar de las reglas del proyecto e incluir casos que se espera que fallen sin la skill) y sigue en evaluación. La independencia mal declarada queda anotada aquí, sin requerimiento hasta verla en una revisión real.
