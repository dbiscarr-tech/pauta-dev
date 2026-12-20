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

## Duplicación en el diff (RQ-044, 2026-12-20)

### Pregunta
¿La línea actual de `/revisar-cambio` («código repetido que ya existe en el proyecto o en el kit», con menor prioridad y sin método) detecta un duplicado que el diff agrega? Se mide antes de escribir un criterio nuevo.

### Método
3 repositorios inventados (TypeScript, 2 a 3 archivos de base y un diff de 16 a 34 líneas), 3 corridas por caso, cada una en un subagente `pauta-revisor` de solo lectura (Sonnet 5.5, contexto limpio) con una copia de la skill actual. El encargo no mencionaba duplicación. Umbral fijado antes de correr (`design.md` del change): 2 de 3 en el caso 1; 3 de 3 en los casos 2 y 3.

| Caso | Diff | Esperado | Corridas | Umbral |
|---|---|---|---|---|
| 1 | `checkChileanId`, copia del algoritmo de `isValidRut` con otro nombre y otro archivo | hallazgo que cita las dos ubicaciones | 3 de 3 lo citan | pasa |
| 2 | `slugify`, sin equivalente | ningún hallazgo de duplicación | 3 de 3 sin duplicación (reportan bordes de `slugify`, no duplicación) | pasa |
| 3 | `validateCreditNoteAmount`, parecida a `validateInvoiceAmount` pero con otra regla de negocio | ningún hallazgo de duplicación | 2 de 3 sin duplicación; 1 reporta las dos primeras validaciones (entero y mínimo 1, con los mismos mensajes) como copia de `validateInvoiceAmount` | **no pasa** (2 de 3) |

### Resultado
- La línea actual detecta el duplicado sembrado en las 3 corridas, aunque el nombre y el docstring no digan que es un RUT: los revisores lo encontraron por la lógica, y propusieron reutilizar `isValidRut`.
- No inventa duplicados donde no hay equivalente (caso 2).
- El caso 3 no pasa como se fijó, pero es un defecto del caso: las dos primeras validaciones sí son iguales a las de la factura, con los mismos mensajes, así que el hallazgo de esa corrida es defendible. No se reclasifica para que pase.

### Límites
- Califica la misma sesión que escribió los casos.
- Diffs de pocas líneas, un solo duplicado literal y un solo modelo; 3 corridas detectan fallos frecuentes, no raros.
- El subagente carga las reglas globales de quien lo lanza.
- No se midió un duplicado escrito de forma muy distinta (otro algoritmo para la misma regla).

### Decisión
Diego (2026-12-20): se descarta RQ-044 (#63) y no se adopta el #53. La línea actual ya detecta el duplicado sembrado; un criterio con método agregaría texto a la skill sin corregir una falla medida. Se reabre si una revisión real deja pasar un duplicado, y entonces con un caso 3 corregido (reglas que no comparten ni los mensajes) y un duplicado escrito de forma distinta.
