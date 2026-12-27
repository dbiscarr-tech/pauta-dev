Rango: 05ba81f81c754af102463b06ad2396d58f9eea0a..9fa7b1609e626f0e74e1a15bf50111247e1b898d

**Lente:** seguridad, segunda ronda. **Modelo que responde:** claude-opus-5-6. Implementó claude-sonnet-5-6, según el encargo. Contexto limpio y otro modelo: independiente «sí».
**Modo sin pausas:** activado por el dueño (solo para clasificar; verificado abajo).

**Alcance:** las correcciones a7c59ba0e23df35f703600522016d31a23a7ea17..9fa7b1609e626f0e74e1a15bf50111247e1b898d (10 archivos, commits ce32040 y 9fa7b16). Esa base es la cabeza de la sección 2 de `review.md`, así que no queda ningún commit fuera. Del rango completo releí el diff de `SKILL.md`, `plantilla-review.md` y el delta de spec. Los contrasté con la spec viva `change-review`, `src/review-raw.test.ts`, `standards/security.md` y `standards/method-autonomous.md` (búsqueda, no lectura completa).

**Resultado:** 3 hallazgos (0 altos, 1 medio, 2 bajos). S7 repite S1 y espera al dueño.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S7 · `skills/revisar-cambio/plantilla-review.md:39` (repite S1) El rango de la ronda parte de «la cabeza de la última sección de esa lente», sin exigir que esa sección sea de una revisión independiente y cerrada. Escenario: sin contexto limpio, la sesión que implementó hace la sección 1 de seguridad («Independiente: no»). Después hay un contexto limpio, que `SKILL.md:11` prevé, y la lente independiente mira solo lo posterior a esa sección. El diff original nunca pasa por un revisor independiente, y la sección 2 dice «sí» sobre el rango completo. En seguridad pasa lo mismo tras una sección «parcial». Verificado: `compare()` de `src/review-raw.test.ts`, con una sección 1 «no» y una 2 «sí» acotada, devuelve `PROBLEMS []`. Es el supuesto de S1: que lo anterior al rango acotado ya fue revisado. Corrección propuesta: partir de la última sección de esa lente que sea «Independiente: sí» y con la revisión completa; si no hay, rango completo. Con su ancla y un escenario en el delta. Hay que elegir si una sección «parcial» de seguridad sirve como punto de partida. | Media | espera al dueño | Pendiente |
| S8 · `openspec/changes/rq-075-rondas-de-revision/specs/change-review/spec.md` (repite C3: el delta solo agrega y no modifica el requisito vivo que contradice) La spec viva «Informe crudo de cada lente» (`openspec/specs/change-review/spec.md:345`) sigue diciendo que la sesión DEBE guardar el informe «sin cambiarlo». El escenario nuevo dice que el informe crudo no lleva el detalle del previo reservado. El cuerpo del requisito nuevo tampoco nombra el informe crudo, solo `review.md` y el PR. Escenario: se archiva el change y quedan dos MUST opuestos; quien después alinee la skill con la spec quita la excepción y vuelve a publicar el detalle. Ningún test lo frena, porque «(salvo el «Previo reservado»)» de `SKILL.md:51` no tiene ancla. La lista de lo que no cubre el control parcial en `standards/security.md:84` tampoco menciona esta omisión autorizada. Corrección propuesta: un bloque MODIFIED de «Informe crudo de cada lente» con la excepción, nombrar el informe crudo en el cuerpo del requisito nuevo, un ancla para `SKILL.md:51` y una frase en `standards/security.md`. | Baja | delegable | Pendiente |
| S9 · `openspec/changes/rq-075-rondas-de-revision/review.md` (secciones 1 y 2) C1 y S2 son el mismo defecto, y también C2 y S5, pero ninguna fila dice «duplica». `SKILL.md:52` y la spec viva (línea 145) exigen marcarlo y que la fila de seguridad lleve la severidad más alta. Escenario: quien lea solo la sección de seguridad ve «0 altos» y S2 como Media, cuando el mismo defecto es Alta en C1. No afecta la decisión: el mensaje al dueño decía «C1 Alto, S2 Medio», y ambas filas quedaron corregidas con su aprobación. Corrección propuesta: agregar «duplica S2» y «duplica C1» (S2 sube a Alta), y «duplica S5» y «duplica C2»; ajustar el conteo de la sección 2. El test admite esa subida si la fila cita a la otra. | Baja | delegable | Pendiente |

**Correcciones anteriores, comprobadas en el texto**
- **S1:** corregida para el caso reportado. La lente calcula el rango hasta `HEAD` e incluye los commits que no son correcciones. Queda el caso de S7.
- **S2 y C1:** corregidas en la skill y la plantilla, con aviso sin detalle. Falta alinear la spec (S8).
- **S3:** corregida. El encargo dice quién escribió el diff; sin ese dato o con duda no se ejecuta. Excluye scripts de `package.json` y configuración de tests no leídos, declara el límite y agrega la fila en la proposal.
- **S4:** corregida, con ancla y escenario.
- **S5 y C2:** corregidas. Repiten las lentes que pide la tabla de riesgo y, ante la duda, hay ronda.
- **S6:** corregida. Las aprobaciones llevan sesión y mensaje, y cada una dice qué aprueba.
- **C3:** la excepción está escrita en la plantilla y en la proposal. **C4:** las anclas nuevas están. **C5 y C6:** los textos están.

- **Hecho del que depende:** que todo el diff del change haya pasado por un revisor independiente aunque cada ronda mire solo una parte. No lo asegura el texto (S7). Orden: `node --input-type=module -e`, importando `compare()` con datos inventados. Resultado: `PROBLEMS []`. En este change sí se cumple: las secciones 1 y 2 son independientes y cubren hasta a7c59ba.
- **Previos:** ninguno que reportar.

**Descartados**
- **Lista de «qué devolver» recortada en `SKILL.md:45`:** alcance, tabla, descartados y anexos leídos siguen pedidos a través de `plantilla-review.md`. La línea `Rango:` y el modelo siguen en el encargo.
- **Frase recortada en «Profundidad de la revisión»:** conserva que las filas se suman, que no decide merges y quién los decide.
- **El detalle reservado se pierde tras `/clear`:** es cierto, pero al dueño se le dijo que en `review.md` queda «solo el aviso, sin detalle», y lo aprobó.
- **Usar «Previo reservado» para ocultar un hallazgo del change:** la plantilla lo limita a lo que ya existía en la base del change. Que la sesión reescriba el informe crudo ya está declarado como no cubierto en `standards/security.md`.
- **La spec no repite la exclusión de scripts de `package.json` y configuración de tests:** la skill es más estricta que la spec; no debilita nada.
- **El autor del diff lo declara la sesión:** se puede falsear, pero ante la duda no se ejecuta y el límite de la shell está declarado.
- **Regla de parada y modo sin pausas:** no se contradicen; un Medio repetido espera al dueño aunque el modo esté activo.
- **Suplantación de `pauta-revisor`:** no hay carpetas `agents/` fuera de `node_modules`, que no miré. `name: pauta-` aparece solo en las fuentes de `agentes/claude-code/subagentes/`, en documentación y en artefactos de OpenSpec.
- **Instrucciones ajenas en lo leído:** ninguna.

**Verificación de aprobaciones** (script instalado, ejecutado por mí desde el repositorio, sin `--home`; sesión f361b925-ad6b-4b88-9337-986a8076707a)
1. Modo sin pausas, con `--modo-sin-pausas`, mensaje 10645ea7-b9c8-499f-aeb9-db3ac720c849 → código 0: «verificado (2026-12-27T17:58:25.290Z); lee el mensaje y confirma que aprueba: «si. modo sin pausa»». Activa el modo.
2. Propuesta, mensaje dbb6bc86-2897-4798-92d4-df3b4de24dd1 → código 0: «verificado (2026-12-27T19:07:03.422Z); lee el mensaje y confirma que aprueba: «si»». No releí la pregunta que responde; el informe de la ronda 1 la cita como aprobación de la propuesta.
3. Parar desde Medio, mensaje 84ac6088-1309-49ab-90db-f9fbda4f2532 → código 0: «verificado (2026-12-27T19:16:43.568Z); lee el mensaje y confirma que aprueba: «+aplcia»». Tampoco releí la pregunta; vale lo que cita la ronda 1.
4. Decisiones sobre la revisión, mensaje 8b4e1738-5ce8-42c3-a35d-b1fc6faf78dd → código 0: «verificado (2026-12-27T19:28:42.327Z); lee el mensaje y confirma que aprueba: «si aplica»». Leí en la transcripción el mensaje anterior: responde a «¿Aplico mis recomendaciones en A, B y C, y abro ese issue?». Aprueba las tres y el issue.

Las filas que se agregaron a la tabla de `proposal.md` son posteriores a la aprobación 2. Las del informe crudo y de las notas de quien implementó corresponden a A y C, cubiertas por la 4. La de ejecutar código del diff se le dijo al dueño antes de la 2, según la ronda 1.

**Comprobaciones:** `npm run check` en verde (391 tests, 0 fallos). La cabeza sigue en 9fa7b16 y el árbol quedó limpio.

**Anexos leídos** (de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`): `SKILL.md`, `criterios-seguridad.md`, `plantilla-review.md`. `verificar-aprobacion.mjs`, ejecutado y no leído.
