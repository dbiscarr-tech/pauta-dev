Rango: 05ba81f81c754af102463b06ad2396d58f9eea0a..a7c59ba0e23df35f703600522016d31a23a7ea17

**Modelo que responde:** `claude-sonnet-5-6`. **Modo sin pausas:** activado por el dueño (solo para clasificar).

**Alcance:**
- Cambios en `skills/revisar-cambio/SKILL.md`, `skills/revisar-cambio/plantilla-review.md`, `src/content.test.ts` y los artefactos de `openspec/changes/rq-075-rondas-de-revision/`.
- Contraste con la fila RQ-075, la spec viva `change-review`, `global/METODO.md`, `method-unattended.md`, `pauta-revisor`, `auditar-normas`, `src/review-raw.test.ts` y `src/infrastructure/reviews.ts`.
- `npm run check`: 391 tests, 0 fallos, build correcto. `openspec validate rq-075-rondas-de-revision --strict`: válido.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · skills/revisar-cambio/plantilla-review.md:34 el detalle de un problema previo de seguridad se excluye de `review.md` y del PR, pero no de `review-raw/`, que `SKILL.md:51` manda guardar sin cambios y commitear (sin OpenSpec, va en el PR). Escenario: repositorio público, la lente S devuelve en «Previos» una inyección que ya está en `main` con su archivo y cómo explotarla; la sesión guarda el informe en `review-raw/1-seguridad.md` y lo commitea, y el fallo sin corregir queda publicado. Contradice también el delta («NO DEBE quedar en review.md ni en el PR», porque ese archivo entra en el diff del PR). | Alta | espera al dueño | Pendiente |
| C2 · skills/revisar-cambio/plantilla-review.md:38 la ronda nueva depende de que se haya corregido un hallazgo de la propia lente, no de lo que tocan las correcciones. Escenario: la lente S da «sin hallazgos» (o la tabla no la pedía), la lente C halla un Medio y su corrección cambia una comprobación de permisos; solo se repite C y el código de permisos nuevo llega al PR sin pasar por la lente de seguridad, aunque la tabla de riesgo la pide para eso. La frase «se corrigió un hallazgo suyo ..., uno de seguridad, o algo que cambia una regla» no aclara si «algo» incluye correcciones de la otra lente. La lista de lo que se debilita en `proposal.md` no lo menciona. | Media | espera al dueño | Pendiente |
| C3 · skills/revisar-cambio/plantilla-review.md:39 la ronda acotada contradice reglas que no se cambiaron. `SKILL.md:60` dice que el rango lo fija la skill y no la sesión, y la spec viva «Rango de la revisión fijado por la skill» dice que la sesión NO DEBE acotarlo; el delta solo agrega requisitos, no modifica ese. Escenario: en la ronda 2, una sesión que sigue el paso 1 manda el rango completo; una que sigue la plantilla elige ella la base de «las correcciones», sin regla que diga qué commit es, y una base posterior deja commits sin revisar mientras `Rango:` sigue mostrando el rango completo y `review-raw.test.ts` pasa. Además el encargo lleva ahora `review.md`, con las notas «Corregido (delegado)» y «Se deja como está» de quien implementó, contra `SKILL.md:45` («ni las conclusiones de quien implementó»). | Media | espera al dueño | Pendiente |
| C4 · src/content.test.ts:1056 el ancla «de terceros» no protege la prohibición de ejecutar un diff de terceros, porque la frase ya está en el párrafo de severidad («acceso de terceros a información ajena»); «ni uno que cambia dependencias o scripts de instalación» no tiene ancla. Escenario: se borra la oración «No ejecuta un diff de terceros ... instalación» de la plantilla y el test sigue pasando. | Baja | delegable | Pendiente |
| C5 · skills/revisar-cambio/SKILL.md:45 la lista de «qué devolver» del encargo no incluye «Previos» ni «Hecho del que depende», y el encargo no nombra las comprobaciones a ejecutar, mientras `agentes/claude-code/subagentes/pauta-revisor.md` limita la shell a leer y a «the checks the assignment names». Escenario: la sesión arma el encargo con la lista de `SKILL.md`; la lente devuelve solo lo listado o no ejecuta nada, y la sección sale sin el hecho probado que el delta exige (MUST). Los 9/9 de `evaluacion.md` muestran que puede funcionar; no está asegurado por el texto. | Baja | delegable | Pendiente |
| C6 · skills/revisar-cambio/plantilla-review.md:35 ofrece «los tests del proyecto» y exige «sin crear archivos», y no siempre se cumplen a la vez. Escenario: en este repositorio el gate `npm run check` compila y escribe archivos; el revisor no sabe si puede correrlo y puede quedar en «sin probar». | Info | delegable | Pendiente |

**Descartados:**
- La frase acortada de «Profundidad de la revisión» (`SKILL.md:31`) no cambia lo que dice: las filas, las lentes y quién decide el merge siguen iguales.
- «repite S1» en la fila encaja en la expresión de `review-raw.test.ts` y no afecta a `reviews.ts`.
- «Previos» como lista no entra en el conteo de `medir` ni en la comparación con el informe crudo.
- La parada frente a «delegable» en `SKILL.md` y en `METODO.md`: la plantilla dice expresamente «ni si era delegable», y el encargo y el puntero llevan a leerla. La parada solo añade espera.
- `SKILL.md` pesa 14.299 bytes, dentro del tope. Queda poco margen (37 bytes) para corregir C3 y C5 ahí.
- `auditar-normas`, los perfiles y `setup` no necesitan cambios: no se agregan archivos a la skill.
- La fila RQ-075 sigue en 📋: se cierra en la tarea 3.6.
- La seguridad de ejecutar código del diff queda para la lente de seguridad. La tabla de riesgo la pide y corre aparte, así que no es un hallazgo.

**Anexos leídos** (los instalados, en `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`): `SKILL.md`, `criterios-codigo.md`, `plantilla-review.md`.

No edité ni commiteé nada; lo único que escribió archivos fue el build de `npm run check`. No vi instrucciones ajenas en el diff ni en los archivos leídos.
